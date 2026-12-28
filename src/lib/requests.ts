import "server-only";
import { randomInt } from "node:crypto";
import { pool } from "./db";
import type { Role } from "./session";
import { moveError, type Kind, type RequestInput, type Status } from "./workflow";

export interface QuoteRequest {
  id: string; ref: string; business: string; contactName: string; email: string; phone: string | null;
  kind: Kind; details: string; status: Status; quoteCents: number | null; createdAt: Date;
}
export interface StatusEvent { status: Status; createdAt: Date }

const COLUMNS = `id, ref, business, contact_name AS "contactName", email, phone, kind, details, status,
  quote_cents AS "quoteCents", created_at AS "createdAt"`;

// No 0/O or 1/I, so a reference can be read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const newRef = () => "MT-" + Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export async function createRequest(input: RequestInput): Promise<string> {
  const { rows } = await pool.query<{ ref: string }>(
    `WITH r AS (
       INSERT INTO requests (ref, business, contact_name, email, phone, kind, details)
       VALUES ($1,$2,$3,$4,NULLIF($5,''),$6,$7) RETURNING id, ref
     ), e AS (INSERT INTO events (request_id, status) SELECT id, 'new' FROM r)
     SELECT ref FROM r`,
    [newRef(), input.business, input.contactName, input.email, input.phone, input.kind, input.details],
  );
  return rows[0]!.ref;
}

// Demo visitors only ever see demo rows, so real clients' details stay private.
export async function listRequests(role: Role): Promise<QuoteRequest[]> {
  const { rows } = await pool.query<QuoteRequest>(
    `SELECT ${COLUMNS} FROM requests WHERE is_demo = $1 ORDER BY created_at DESC LIMIT 200`, [role === "demo"]);
  return rows;
}

export async function getRequest(id: string, role: Role): Promise<QuoteRequest | null> {
  if (!/^\d{1,18}$/.test(id)) return null;
  const { rows } = await pool.query<QuoteRequest>(
    `SELECT ${COLUMNS} FROM requests WHERE id = $1 AND is_demo = $2`, [id, role === "demo"]);
  return rows[0] ?? null;
}

export async function getByRef(ref: string) {
  const { rows } = await pool.query<QuoteRequest>(`SELECT ${COLUMNS} FROM requests WHERE ref = $1`, [ref.toUpperCase()]);
  const request = rows[0];
  return request ? { request, events: await getEvents(request.id) } : null;
}

export async function getEvents(id: string): Promise<StatusEvent[]> {
  const { rows } = await pool.query<StatusEvent>(
    `SELECT status, created_at AS "createdAt" FROM events WHERE request_id = $1 ORDER BY created_at, id`, [id]);
  return rows;
}

type Target = { id: string; role: Role } | { ref: string };

/** Moves a request inside a transaction, so two people can't act on the same old status. */
export async function moveRequest(target: Target, to: Status, quoteCents?: number): Promise<string | null> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = "id" in target
      ? await client.query("SELECT id, status, quote_cents FROM requests WHERE id = $1 AND is_demo = $2 FOR UPDATE", [target.id, target.role === "demo"])
      : await client.query("SELECT id, status, quote_cents FROM requests WHERE ref = $1 FOR UPDATE", [target.ref]);
    const row = rows[0] as { id: string; status: Status; quote_cents: number | null } | undefined;
    const quote = quoteCents ?? row?.quote_cents ?? null;
    const error = row ? moveError(row.status, to, quote) : "That request no longer exists.";
    if (error || !row) {
      await client.query("ROLLBACK");
      return error;
    }
    await client.query("UPDATE requests SET status = $2, quote_cents = $3, updated_at = now() WHERE id = $1", [row.id, to, quote]);
    await client.query("INSERT INTO events (request_id, status) VALUES ($1, $2)", [row.id, to]);
    await client.query("COMMIT");
    return null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

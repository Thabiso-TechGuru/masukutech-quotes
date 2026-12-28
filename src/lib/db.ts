import "server-only";
import pg from "pg";

// Reuse one pool across hot reloads in development.
const store = globalThis as unknown as { pool?: pg.Pool };
export const pool = (store.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));

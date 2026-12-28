// Creates the tables and, on an empty database, adds fictional demo requests.
import { readFile } from "node:fs/promises";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(4821)");
  await client.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));

  const { rows } = await client.query("SELECT count(*)::int AS n FROM requests WHERE is_demo");
  if (rows[0].n === 0) {
    const path = ["new", "contacted", "quoted", "accepted", "building", "live"];
    const demo = [
      ["DEMO-BAKERY", "Sunrise Bakery", "Lerato M.", "online_shop", "live", 890000, 24, "Customers order by phone and we lose track. We want them to order bread and cakes online and pick a collection time."],
      ["DEMO-SALON", "Crown Hair Studio", "Naledi K.", "business_site", "building", 520000, 13, "A site with our price list, photos of our work and a way to ask for a booking."],
      ["DEMO-PLUMBER", "FlowRight Plumbing", "Sipho D.", "one_page", "accepted", 260000, 9, "One page people can find on Google, with a button to WhatsApp us in an emergency."],
      ["DEMO-TUTOR", "Bright Minds Tutoring", "Ayanda T.", "web_app", "quoted", 2400000, 6, "Parents need to book lessons, see progress notes and get reminders."],
      ["DEMO-GARDEN", "Greenline Gardens", "Johan V.", "business_site", "contacted", null, 3, "We need a gallery of finished gardens and a form for site visits."],
      ["DEMO-CAFE", "Corner Table Cafe", "Zanele P.", "one_page", "new", null, 1, "Our menu changes weekly. We want to update it ourselves from a phone."],
    ];
    for (const [ref, business, name, kind, status, quote, daysAgo, details] of demo) {
      const { rows: [r] } = await client.query(
        `INSERT INTO requests (ref, business, contact_name, email, kind, details, status, quote_cents, is_demo, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true, now() - make_interval(days => $9), now()) RETURNING id`,
        [ref, business, name, "demo@example.com", kind, details, status, quote, daysAgo],
      );
      const steps = path.slice(0, path.indexOf(status) + 1);
      for (const [i, step] of steps.entries()) {
        await client.query(
          "INSERT INTO events (request_id, status, created_at) VALUES ($1,$2, now() - make_interval(hours => $3))",
          [r.id, step, Math.round(daysAgo * 24 * (1 - i / steps.length))],
        );
      }
    }
  }
  await client.query("COMMIT");
  console.log("Database ready");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}

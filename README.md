# MasukuTech Quotes

Clients ask for a website quote, then follow the project on a private link until launch. The business runs every request from one dashboard.

**Live app:** https://masukutech-quotes-k5yu.onrender.com (free hosting, so the first load can take a minute)

**Try it:** open the [dashboard](https://masukutech-quotes-k5yu.onrender.com/dashboard) and choose "Open the demo". The clients there are made up.

## What it does

- Quote request form with server-side validation, a bot trap and rate limiting
- Private tracking page with progress, quote, 50/50 payment split and quote acceptance
- Dashboard with status filters, totals and the next allowed step for each request
- Two roles: the owner sees real requests, demo visitors see only sample data

It does not take payments. It shows the deposit amount only.

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Postgres, Zod, Vitest. Hosted on Render.

## How it's put together

| Path | Job |
| --- | --- |
| `src/lib/workflow.ts` | Status rules, money and validation. No framework code, so it's easy to test |
| `src/lib/requests.ts` | All SQL. Status changes lock the row inside a transaction |
| `src/lib/session.ts` | Signed, HTTP-only session cookie and role checks |
| `src/app/actions.ts` | Server Actions used by the forms |
| `src/app/api` | REST endpoints |
| `db/` | Schema and demo data |

## API

| Request | Result |
| --- | --- |
| `POST /api/requests` | Creates a request and returns its reference |
| `GET /api/requests` | Lists requests (needs a session) |
| `GET /api/health` | Checks the database connection |

## Run it

Needs Node 22 and Postgres.

```bash
npm install
cp .env.example .env   # then fill it in
set -a; . ./.env; set +a
npm run db:migrate
npm run dev
```

`npm test` runs the unit tests and `npm run typecheck` checks types.

## AI use

Built with Claude as the AI coding tool. It wrote the code from a product brief, and the main flows were tested in a real browser against Postgres.

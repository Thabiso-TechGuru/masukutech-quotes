import type { Metadata } from "next";
import Link from "next/link";
import { listRequests } from "@/lib/requests";
import { requireRole } from "@/lib/session";
import { KIND_LABEL, rand, STATUS_LABEL, STATUSES, type Status } from "@/lib/workflow";

export const metadata: Metadata = { title: "Requests" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const all = await listRequests(await requireRole());
  const wanted = (await searchParams).status;
  const active = STATUSES.find((s) => s === wanted);
  const shown = active ? all.filter((r) => r.status === active) : all;
  const sum = (statuses: Status[]) => all.filter((r) => statuses.includes(r.status)).reduce((t, r) => t + (r.quoteCents ?? 0), 0);

  const tab = (label: string, count: number, href: string, on: boolean) => (
    <Link key={label} href={href} aria-current={on ? "page" : undefined}
      className={`rounded-full border px-4 py-2 font-medium ${on ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-ink"}`}>
      {label} <span className="tabular-nums">{count}</span>
    </Link>
  );

  return (
    <>
      <h1 className="text-4xl">Requests</h1>
      <p className="mt-3 text-lg">
        <strong>{rand(sum(["quoted"]))}</strong> waiting on clients, <strong>{rand(sum(["accepted", "building", "live"]))}</strong> won.
      </p>
      <nav aria-label="Filter by status" className="my-6 flex flex-wrap gap-2">
        {tab("All", all.length, "/dashboard", !active)}
        {STATUSES.map((s) => ({ s, n: all.filter((r) => r.status === s).length })).filter(({ s, n }) => n || s === active)
          .map(({ s, n }) => tab(STATUS_LABEL[s], n, `/dashboard?status=${s}`, s === active))}
      </nav>
      {shown.length === 0 ? <p className="card p-6 text-soft">No requests here yet.</p> : (
        <ul className="card divide-y divide-line">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={`/dashboard/${r.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-4 hover:bg-page">
                <span className="font-display text-lg font-bold">{r.business}</span>
                <span className="text-right font-semibold tabular-nums">{r.quoteCents ? rand(r.quoteCents) : "No quote yet"}</span>
                <span className="text-soft">{KIND_LABEL[r.kind]}</span>
                <span className="text-right text-soft">{STATUS_LABEL[r.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

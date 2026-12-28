import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { acceptQuote } from "@/app/actions";
import { Progress } from "@/components/progress";
import { getByRef } from "@/lib/requests";
import { KIND_LABEL, rand, splitPayment } from "@/lib/workflow";

export const metadata: Metadata = { title: "Track your project", robots: { index: false } };

export default async function Track({ params, searchParams }: {
  params: Promise<{ ref: string }>; searchParams: Promise<{ sent?: string }>;
}) {
  const found = await getByRef(decodeURIComponent((await params).ref));
  if (!found) notFound();
  const { request, events } = found;
  const demo = request.ref.startsWith("DEMO-");
  const parts = request.quoteCents ? splitPayment(request.quoteCents) : null;

  return (
    <div className="mx-auto max-w-2xl">
      {(await searchParams).sent && (
        <p role="status" className="mb-6 rounded-md bg-sun px-4 py-3 font-semibold">
          Request sent. Save this page or your reference so you can come back to it.
        </p>
      )}
      <p className="text-soft">Reference <strong className="text-ink">{request.ref}</strong></p>
      <h1 className="mt-1 text-4xl">{request.business}</h1>
      <p className="mt-1 text-lg text-soft">{KIND_LABEL[request.kind]}</p>

      <div className="card mt-8 p-6">
        {request.status === "declined"
          ? <p>This request is closed. Send a new one if you&apos;d like to pick it up again.</p>
          : <Progress status={request.status} events={events} />}
      </div>

      {parts && request.quoteCents && !["declined", "contacted"].includes(request.status) && (
        <section className="card mt-6 p-6">
          <h2 className="text-2xl">Your quote: {rand(request.quoteCents)}</h2>
          <dl className="mt-4 grid gap-2">
            <div className="flex justify-between"><dt>Deposit to start (50%)</dt><dd className="font-semibold tabular-nums">{rand(parts.deposit)}</dd></div>
            <div className="flex justify-between"><dt>Balance before launch</dt><dd className="font-semibold tabular-nums">{rand(parts.balance)}</dd></div>
          </dl>
          {request.status === "quoted" && (demo
            ? <p className="mt-5 text-soft">This is a sample. On a real project, the client accepts the quote here.</p>
            : <form action={acceptQuote.bind(null, request.ref)} className="mt-5"><button className="btn w-full">Accept quote</button></form>)}
        </section>
      )}
    </div>
  );
}

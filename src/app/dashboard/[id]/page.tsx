import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Progress } from "@/components/progress";
import { StatusForm } from "@/components/status-form";
import { getEvents, getRequest } from "@/lib/requests";
import { requireRole } from "@/lib/session";
import { KIND_LABEL, nextStatuses, rand } from "@/lib/workflow";

export const metadata: Metadata = { title: "Request" };

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const request = await getRequest((await params).id, await requireRole());
  if (!request) notFound();
  const events = await getEvents(request.id);

  return (
    <>
      <Link href="/dashboard" className="font-semibold underline">All requests</Link>
      <h1 className="mt-4 text-4xl">{request.business}</h1>
      <p className="mt-1 text-lg text-soft">
        {KIND_LABEL[request.kind]}{request.quoteCents ? `, quoted at ${rand(request.quoteCents)}` : ""}
      </p>
      <div className="mt-8 grid items-start gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-6">
          <section className="card p-6">
            <h2 className="text-xl">What they asked for</h2>
            <p className="mt-2 whitespace-pre-wrap break-words">{request.details}</p>
            <p className="mt-5 break-words border-t border-line pt-4 text-soft">
              {request.contactName}, <a className="underline" href={`mailto:${request.email}`}>{request.email}</a>
              {request.phone && <>, {request.phone}</>}
            </p>
          </section>
          <section className="card p-6">
            <h2 className="mb-4 text-xl">Next step</h2>
            <StatusForm key={request.status} id={request.id} options={nextStatuses(request.status)} quoteCents={request.quoteCents} />
          </section>
        </div>
        <section className="card p-6">
          <h2 className="mb-4 text-xl">Progress</h2>
          {request.status === "declined" ? <p className="text-soft">Closed</p> : <Progress status={request.status} events={events} />}
          <Link href={`/track/${request.ref}`} className="mt-6 inline-block font-semibold underline">Open the client&apos;s page</Link>
        </section>
      </div>
    </>
  );
}

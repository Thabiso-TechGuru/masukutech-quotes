import type { StatusEvent } from "@/lib/requests";
import { STATUS_LABEL, type Status } from "@/lib/workflow";

const STEPS: Status[] = ["new", "contacted", "quoted", "accepted", "building", "live"];
const day = new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short", timeZone: "Africa/Johannesburg" });

export function Progress({ status, events }: { status: Status; events: StatusEvent[] }) {
  const at = STEPS.indexOf(status);
  return (
    <ol>
      {STEPS.map((step, i) => {
        const done = i <= at;
        const when = done ? events.findLast((e) => e.status === step)?.createdAt : undefined;
        return (
          <li key={step} aria-current={i === at ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {i < STEPS.length - 1 && <span aria-hidden className={`absolute left-[9px] top-5 h-full w-0.5 ${i < at ? "bg-brand" : "bg-line"}`} />}
            <span aria-hidden className={`relative mt-0.5 size-5 shrink-0 rounded-full border-2 ${i === at ? "border-brand bg-sun" : done ? "border-brand bg-brand" : "border-line bg-white"}`} />
            <span className={i === at ? "font-bold" : done ? "" : "text-soft"}>{step === "new" ? "Request received" : STATUS_LABEL[step]}</span>
            {when && <time dateTime={when.toISOString()} className="ml-auto text-sm text-soft">{day.format(when)}</time>}
          </li>
        );
      })}
    </ol>
  );
}

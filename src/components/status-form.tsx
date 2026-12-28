"use client";
import { useActionState } from "react";
import { changeStatus, type FormState } from "@/app/actions";
import { STATUS_LABEL, type Status } from "@/lib/workflow";

export function StatusForm({ id, options, quoteCents }: { id: string; options: readonly Status[]; quoteCents: number | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(changeStatus.bind(null, id), {});
  if (!options.length) return <p className="text-soft">This project is live. Nothing left to do.</p>;
  return (
    <form action={action} className="grid gap-4">
      {options.includes("quoted") && (
        <label className="grid gap-1 font-semibold">
          Quote amount (rand)
          <input name="quote" type="number" min="1" step="0.01" inputMode="decimal" className="field"
            defaultValue={quoteCents ? quoteCents / 100 : ""} />
        </label>
      )}
      <p role="alert" className="font-medium text-bad empty:hidden">{state.message}</p>
      <div className="flex flex-wrap gap-3">
        {options.map((s) => (
          <button key={s} name="to" value={s} disabled={pending} className={s === "declined" ? "btn-quiet" : "btn"}>
            {s === "declined" ? "Close request" : `Move to ${STATUS_LABEL[s].toLowerCase()}`}
          </button>
        ))}
      </div>
    </form>
  );
}

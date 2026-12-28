"use client";
import { useActionState } from "react";
import { submitRequest, type FormState } from "@/app/actions";
import { KIND_LABEL, KINDS } from "@/lib/workflow";

export function RequestForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitRequest, {});

  const wrap = (name: string, label: string, control: React.ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-1 block font-semibold">{label}</label>
      {control}
      {state.errors?.[name]?.[0] && <p id={`${name}-error`} className="mt-1 text-sm font-medium text-bad">{state.errors[name][0]}</p>}
    </div>
  );
  const props = (name: string) => ({
    id: name, name, className: "field", defaultValue: state.values?.[name] ?? "",
    "aria-invalid": !!state.errors?.[name], "aria-describedby": state.errors?.[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={action} noValidate className="card grid gap-5 p-6">
      <h2 className="text-2xl">Tell us about your project</h2>
      {wrap("business", "Business name", <input {...props("business")} autoComplete="organization" />)}
      <div className="grid gap-5 sm:grid-cols-2">
        {wrap("contactName", "Your name", <input {...props("contactName")} autoComplete="name" />)}
        {wrap("phone", "WhatsApp number (optional)", <input {...props("phone")} type="tel" autoComplete="tel" />)}
      </div>
      {wrap("email", "Email", <input {...props("email")} type="email" autoComplete="email" />)}
      {wrap("kind", "What do you need?",
        <select {...props("kind")} key={state.values?.kind}>
          <option value="" disabled>Choose one</option>
          {KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
        </select>)}
      {wrap("details", "What should it do for your business?", <textarea {...props("details")} rows={5} />)}
      <div hidden><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p role="alert" className="font-medium text-bad empty:hidden">{state.message}</p>
      <button className="btn" disabled={pending}>{pending ? "Sending…" : "Ask for a quote"}</button>
    </form>
  );
}

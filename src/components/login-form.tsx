"use client";
import { useActionState } from "react";
import { signIn, type FormState } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1 font-semibold">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      <p role="alert" className="font-medium text-bad empty:hidden">{state.message}</p>
      <button className="btn-quiet" disabled={pending}>Sign in as owner</button>
    </form>
  );
}

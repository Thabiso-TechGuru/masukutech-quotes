"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { allow, clientIp } from "@/lib/rate-limit";
import { createRequest, moveRequest } from "@/lib/requests";
import { endSession, passwordMatches, requireRole, startSession } from "@/lib/session";
import { quoteSchema, requestSchema, STATUSES } from "@/lib/workflow";

export interface FormState { message?: string; errors?: Record<string, string[] | undefined>; values?: Record<string, string> }

export async function submitRequest(_: FormState, form: FormData): Promise<FormState> {
  const values = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  if (values.website) return { message: "Something went wrong. Please try again." }; // hidden field that only bots fill in
  const parsed = requestSchema.safeParse(values);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };
  if (!allow(`submit:${clientIp(await headers())}`, 5, 60 * 60_000))
    return { message: "You've sent several requests. Please try again in an hour.", values };
  const ref = await createRequest(parsed.data);
  redirect(`/track/${ref}?sent=1`);
}

export async function findRequest(form: FormData) {
  const ref = String(form.get("ref") ?? "").trim().toUpperCase();
  redirect(ref ? `/track/${encodeURIComponent(ref)}` : "/");
}

export async function acceptQuote(ref: string): Promise<void> {
  if (!ref.startsWith("DEMO-")) await moveRequest({ ref }, "accepted");
  revalidatePath(`/track/${ref}`);
}

export async function signInDemo() {
  await startSession("demo");
  redirect("/dashboard");
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!allow(`login:${clientIp(await headers())}`, 5, 15 * 60_000))
    return { message: "Too many attempts. Try again in 15 minutes." };
  if (!passwordMatches(String(form.get("password") ?? ""))) return { message: "That password isn't right." };
  await startSession("owner");
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/");
}

export async function changeStatus(id: string, _: FormState, form: FormData): Promise<FormState> {
  const role = await requireRole();
  const to = z.enum(STATUSES).safeParse(form.get("to"));
  if (!to.success) return { message: "Choose a valid status." };
  let quote: number | undefined;
  if (to.data === "quoted") {
    const parsed = quoteSchema.safeParse(form.get("quote"));
    if (!parsed.success) return { message: parsed.error.issues[0]?.message };
    quote = parsed.data;
  }
  const error = await moveRequest({ id, role }, to.data, quote);
  if (error) return { message: error };
  revalidatePath("/dashboard", "layout");
  return {};
}

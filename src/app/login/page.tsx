import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signInDemo } from "@/app/actions";
import { LoginForm } from "@/components/login-form";
import { getRole } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard sign-in" };

export default async function Login() {
  if (await getRole()) redirect("/dashboard");
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-4xl">Dashboard</h1>
      <p className="mt-3 text-lg text-soft">Try it with made-up clients. No account needed.</p>
      <form action={signInDemo} className="mt-6"><button className="btn w-full">Open the demo</button></form>
      <details className="card mt-8 p-5">
        <summary className="cursor-pointer font-semibold">Owner sign-in</summary>
        <div className="mt-4"><LoginForm /></div>
      </details>
    </div>
  );
}

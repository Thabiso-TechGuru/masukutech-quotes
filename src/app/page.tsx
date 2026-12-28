import Link from "next/link";
import { findRequest } from "./actions";
import { RequestForm } from "@/components/request-form";

export default function Home() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
      <section>
        <h1 className="text-4xl leading-tight sm:text-5xl">Get a website quote, then watch it get built</h1>
        <p className="mt-5 max-w-prose text-lg text-soft">
          Describe what your business needs in plain words. You&apos;ll get a private link that shows your quote, your
          deposit and every step until launch.
        </p>
        <form action={findRequest} className="mt-10 grid gap-2">
          <label htmlFor="ref" className="font-semibold">Already have a reference?</label>
          <div className="flex gap-2">
            <input id="ref" name="ref" required placeholder="MT-…" autoComplete="off" className="field uppercase placeholder:normal-case" />
            <button className="btn-quiet">Track</button>
          </div>
        </form>
        <p className="mt-6">
          Just looking? <Link href="/track/DEMO-TUTOR" className="font-semibold underline">See a sample project</Link>
        </p>
      </section>
      <RequestForm />
    </div>
  );
}

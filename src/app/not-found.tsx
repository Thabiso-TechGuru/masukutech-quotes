import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-prose">
      <h1 className="text-3xl">We couldn&apos;t find that</h1>
      <p className="mt-3 text-soft">Check the reference for typing mistakes. It starts with MT- and has 10 characters after it.</p>
      <Link href="/" className="btn mt-6">Back to start</Link>
    </div>
  );
}

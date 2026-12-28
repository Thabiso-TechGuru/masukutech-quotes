import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "MasukuTech Quotes", template: "%s | MasukuTech Quotes" },
  description: "Ask for a website or app quote and follow your project from first message to launch.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA">
      <body className="flex min-h-dvh flex-col">
        <header className="bg-brand text-white">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
            <Link href="/" className="font-display text-xl font-bold">MasukuTech</Link>
            <Link href="/dashboard" className="py-2 font-medium underline-offset-4 hover:underline">Dashboard</Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">{children}</main>
        <footer className="mx-auto w-full max-w-5xl px-5 py-6 text-sm text-soft">
          A MasukuTech project by Thabiso Masuku. Built with Next.js, TypeScript, Postgres and Claude.{" "}
          <a className="underline" href="https://github.com/Thabiso-TechGuru/masukutech-quotes">See the code</a>
        </footer>
      </body>
    </html>
  );
}

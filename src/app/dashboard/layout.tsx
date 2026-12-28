import { signOut } from "@/app/actions";
import { requireRole } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const role = await requireRole();
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-soft">{role === "demo" ? "Demo: these clients are made up, so change anything you like." : "Signed in as owner"}</p>
        <form action={signOut}><button className="btn-quiet">Sign out</button></form>
      </div>
      {children}
    </>
  );
}

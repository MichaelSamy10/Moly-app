import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentAdmin } from "@/lib/admin/auth";

async function Check({ children }: { children: () => Promise<React.ReactNode> }) {
  if (!(await currentAdmin())) redirect("/admin");
  return children();
}

// A dashboard page: back link, title, and content that only signed-in admins get.
export function AdminScreen({ title, back = "/admin", children }: { title: string; back?: string; children: () => Promise<React.ReactNode> }) {
  return (
    <>
      <a href={back} className="text-accent">← Back</a>
      <h1 className="m-0 text-2xl font-semibold">{title}</h1>
      <Suspense fallback={<p className="m-0 text-muted">Loading…</p>}>
        <Check>{children}</Check>
      </Suspense>
    </>
  );
}

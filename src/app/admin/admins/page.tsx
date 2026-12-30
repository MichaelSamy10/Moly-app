import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { InviteAdmin } from "@/components/admin/InviteAdmin";
import { card, linkButton } from "@/components/admin/ui";
import { currentAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";
import { cancelInvite, removeAdmin } from "../actions";

async function Admins() {
  const me = await currentAdmin();
  if (!me) redirect("/admin");
  const [admins, invites] = await Promise.all([
    db().admin.findMany({ orderBy: { createdAt: "asc" } }),
    db().invite.findMany({ where: { expiresAt: { gt: new Date() } }, orderBy: { email: "asc" } }),
  ]);
  const row = "flex flex-wrap items-center justify-between gap-3";
  return (
    <>
      <section className={`${card} flex flex-col gap-3`}>
        <h2 className="m-0 text-lg font-semibold">Admins</h2>
        {admins.map((a) => (
          <div key={a.id} className={row}>
            <span className="break-all">
              {a.email}
              {a.id === me.id && <span className="text-muted"> (you)</span>}
            </span>
            {a.id !== me.id && (
              <details>
                <summary className={linkButton}>Remove</summary>
                <form action={removeAdmin} className="mt-2">
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" className={linkButton}>
                    Yes, remove
                  </button>
                </form>
              </details>
            )}
          </div>
        ))}
      </section>
      {invites.length > 0 && (
        <section className={`${card} flex flex-col gap-3`}>
          <h2 className="m-0 text-lg font-semibold">Waiting invites</h2>
          {invites.map((i) => (
            <form key={i.email} action={cancelInvite} className={row}>
              <input type="hidden" name="email" value={i.email} />
              <span className="break-all">{i.email}</span>
              <button type="submit" className={linkButton}>
                Cancel
              </button>
            </form>
          ))}
        </section>
      )}
      <InviteAdmin />
    </>
  );
}

export default function AdminsPage() {
  return (
    <>
      <Link href="/admin" className="text-accent">
        ← Back
      </Link>
      <Suspense fallback={<p className="m-0 text-muted">Loading…</p>}>
        <Admins />
      </Suspense>
    </>
  );
}

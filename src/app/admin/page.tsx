import Link from "next/link";
import { Suspense } from "react";
import { SignIn } from "@/components/admin/SignIn";
import { button, card, linkButton } from "@/components/admin/ui";
import { currentAdmin } from "@/lib/admin/auth";
import { signOut } from "./actions";

async function Home() {
  const admin = await currentAdmin();
  if (!admin)
    return (
      <>
        <SignIn />
        <p className="m-0 text-sm text-muted">
          First time here? Use your invite link, or the <Link href="/admin/setup" className="text-accent">setup page</Link>.
        </p>
      </>
    );
  return (
    <>
      <p className="m-0">
        Signed in as <strong>{admin.email}</strong>
      </p>
      <div className={card}>
        <p className="m-0">Editing products and pages here is coming next. For now, keep using Pages CMS.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/admin/admins" className={button}>
          Admins
        </Link>
        <form action={signOut}>
          <button type="submit" className={linkButton}>
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="m-0 text-muted">Loading…</p>}>
      <Home />
    </Suspense>
  );
}

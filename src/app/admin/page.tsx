import Link from "next/link";
import { Suspense } from "react";
import { SignIn } from "@/components/admin/SignIn";
import { card, linkButton } from "@/components/admin/ui";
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
      {/* Full page loads, so editors never show old values. */}
      <nav className="flex flex-col gap-3">
        {[
          ["/admin/products", "Products"],
          ["/admin/categories", "Categories"],
          ["/admin/about", "About page"],
          ["/admin/contact", "Contact page"],
          ["/admin/settings", "Site settings"],
          ["/admin/admins", "Admins"],
        ].map(([href, label]) => (
          <a key={href} href={href} className={`${card} text-lg font-semibold text-ink no-underline`}>
            {label}
          </a>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/" className={linkButton}>
          View website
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

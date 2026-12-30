import type { Metadata } from "next";
import Link from "next/link";

// The dashboard is private: kept out of search engines. English only, left to right.
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main dir="ltr" lang="en" className="mx-auto flex w-full max-w-[560px] flex-col gap-6 px-5 pb-20 pt-8">
      <Link href="/admin" className="font-serif text-3xl font-semibold text-ink no-underline">
        Moly admin
      </Link>
      {children}
    </main>
  );
}

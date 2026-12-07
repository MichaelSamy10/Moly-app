"use client";

import Link from "next/link";
import { useApp } from "./Providers";

export function NotFoundView() {
  const { t } = useApp();
  return (
    <main className="mx-auto max-w-[720px] px-6 py-24 text-center">
      <h1 className="m-0 mb-4 font-serif text-[clamp(36px,6vw,56px)] font-semibold">{t.notFoundTitle}</h1>
      <p className="mb-8 mt-0 text-lg text-muted">{t.notFoundMsg}</p>
      <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-btn px-6 text-[15px] font-semibold text-on-btn no-underline hover:text-on-btn">
        {t.goHome}
      </Link>
    </main>
  );
}

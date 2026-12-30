"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

function Gate({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}

// Leaves its content (site header, footer, analytics) out of the admin dashboard.
// The Suspense is for pages built on first visit (a newly added product), where the
// address is not known in advance.
export function PublicOnly({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

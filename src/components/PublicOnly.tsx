"use client";

import { usePathname } from "next/navigation";

// Leaves its content (site header, footer, analytics) out of the admin dashboard.
export function PublicOnly({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}

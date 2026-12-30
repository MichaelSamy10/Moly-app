import { AdminScreen } from "@/components/admin/Guard";
import { ScentsForm } from "@/components/admin/ScentsForm";
import { db } from "@/lib/admin/db";
import { readScents } from "@/lib/admin/read";
import type { Scent } from "@/lib/content";
import { scentKey } from "@/lib/scents";

export default function ScentsPage() {
  return (
    <AdminScreen title="Scents">
      {async () => {
        const used: Record<string, number> = {};
        for (const p of await db().product.findMany({ select: { scents: true } }))
          for (const s of p.scents as unknown as Scent[]) used[scentKey(s)] = (used[scentKey(s)] ?? 0) + 1;
        return <ScentsForm scents={await readScents()} used={used} />;
      }}
    </AdminScreen>
  );
}

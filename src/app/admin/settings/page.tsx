import { AdminScreen } from "@/components/admin/Guard";
import { SiteForm } from "@/components/admin/PageForms";
import { readSite } from "@/lib/admin/read";

export default function Page() {
  return <AdminScreen title="Site settings">{async () => <SiteForm site={await readSite()} />}</AdminScreen>;
}

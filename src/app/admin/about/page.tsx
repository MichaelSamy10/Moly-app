import { AdminScreen } from "@/components/admin/Guard";
import { AboutForm } from "@/components/admin/PageForms";
import { readAbout } from "@/lib/admin/read";

export default function Page() {
  return <AdminScreen title="About page">{async () => <AboutForm about={await readAbout()} />}</AdminScreen>;
}

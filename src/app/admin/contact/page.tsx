import { AdminScreen } from "@/components/admin/Guard";
import { ContactForm } from "@/components/admin/PageForms";
import { readContact } from "@/lib/admin/read";

export default function Page() {
  return <AdminScreen title="Contact page">{async () => <ContactForm contact={await readContact()} />}</AdminScreen>;
}

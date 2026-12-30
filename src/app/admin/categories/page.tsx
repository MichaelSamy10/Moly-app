import { AdminScreen } from "@/components/admin/Guard";
import { CategoriesForm } from "@/components/admin/CategoriesForm";
import { readCategories } from "@/lib/admin/read";

export default function Page() {
  return <AdminScreen title="Categories">{async () => <CategoriesForm categories={await readCategories()} />}</AdminScreen>;
}

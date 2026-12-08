import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { PageHeader } from "@/components/admin/ui";
import { CustomerForm } from "@/components/admin/CustomerForm";

export default async function NewCustomerPage() {
  await requireAdmin();
  const { t } = await getT();
  return (
    <div className="max-w-2xl">
      <PageHeader title={t.admin.customers.new} back="/admin/customers" />
      <CustomerForm />
    </div>
  );
}

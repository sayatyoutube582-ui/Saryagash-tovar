import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { PageHeader } from "@/components/admin/ui";
import { ImportTool } from "./ImportTool";

export default async function ImportPage() {
  await requireAdmin();
  const { t } = await getT();
  return (
    <>
      <PageHeader title={t.admin.import.title} back="/admin/products">
        <a href="/api/admin/export?type=products" className="btn-outline btn-sm">{t.admin.finance.exportCsv}</a>
      </PageHeader>
      <ImportTool />
    </>
  );
}

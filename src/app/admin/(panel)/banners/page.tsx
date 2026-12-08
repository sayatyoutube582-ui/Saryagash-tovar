import { Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { PageHeader } from "@/components/admin/ui";
import { BannerForm } from "@/components/admin/BannerForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteBanner } from "../content-actions";

export default async function BannersPage() {
  await requireAdmin();
  const { t } = await getT();
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title={t.admin.banners.title} />
      <div className="space-y-4">
        {banners.map((b) => (
          <div key={b.id} className="card p-5">
            <div className="mb-2 flex justify-end"><form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><ConfirmButton><Trash2 className="h-3.5 w-3.5" /></ConfirmButton></form></div>
            <BannerForm b={b} />
          </div>
        ))}
        <div className="card border-dashed p-5"><h2 className="mb-3 font-semibold">{t.admin.banners.new}</h2><BannerForm /></div>
      </div>
    </>
  );
}

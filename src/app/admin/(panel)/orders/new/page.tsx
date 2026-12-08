import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { getSettings, intSetting } from "@/lib/settings";
import { pickProducts } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { NewOrderForm } from "@/components/admin/OrderEditor";

export default async function NewOrderPage({ searchParams }: { searchParams: Promise<{ customer?: string }> }) {
  await requireAdmin();
  const { customer } = await searchParams;
  const { t } = await getT();
  const [products, customers, settings] = await Promise.all([
    pickProducts(),
    prisma.customer.findMany({ select: { id: true, name: true, phone: true, address: true }, orderBy: { name: "asc" }, take: 3000 }),
    getSettings(),
  ]);
  return (
    <>
      <PageHeader title={t.admin.orders.new} back="/admin/orders" />
      <NewOrderForm products={products} customers={customers} defaultCustomerId={customer} defaultDeliveryFee={intSetting(settings.deliveryFee)} />
    </>
  );
}

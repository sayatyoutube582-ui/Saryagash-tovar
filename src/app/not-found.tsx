import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="heading text-6xl font-semibold text-sage-300">404</p>
      <p className="text-lg">{t.common.noResults}</p>
      <Link href="/" className="btn-primary">{t.nav.home}</Link>
    </div>
  );
}

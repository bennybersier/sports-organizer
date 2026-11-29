import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { SportlyLogo } from "@/components/brand/sportly-logo";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("app");

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-4 md:p-10">
      <Link href="/" aria-label={t("name")}>
        <SportlyLogo width={160} />
      </Link>
      <main className="w-full max-w-sm">{children}</main>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu } from "lucide-react";

import { useSidebar } from "@/components/ui/sidebar";
import { NAVIGATION, type NavItem } from "@/domain/navigation";
import { cn } from "@/lib/utils";

/**
 * The phone's bottom bar: the three places a coach goes all week, and the
 * full menu.
 *
 * Phones only (below `md`, where the sidebar becomes a sheet). The links are
 * taken from the sidebar's own definition — same icons, same permissions — so
 * the two cannot drift apart, and a link the person may not open is left out
 * just as the sidebar leaves it out. "Menu" opens that same sidebar sheet.
 *
 * It steps aside while the squad sheet's save bar is on screen: both sit at
 * the foot of the screen, and saving the call-ups matters more than switching
 * page. The shell reserves the room for whichever is showing.
 */
const SHORTCUTS = ["teams", "matches", "calendar"] as const;

const ITEMS: NavItem[] = SHORTCUTS.map((key) => {
  const item = NAVIGATION.flatMap((section) => section.items).find(
    (entry) => entry.titleKey === key,
  );
  if (!item) throw new Error(`Bottom bar shortcut "${key}" is not in NAVIGATION`);
  return item;
});

export function MobileBottomNav({ permissions }: { permissions: string[] }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { openMobile, setOpenMobile } = useSidebar();
  const granted = new Set(permissions);
  const items = ITEMS.filter((item) => !item.permission || granted.has(item.permission));

  const cell =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors";

  return (
    <nav
      aria-label={t("mobileBar")}
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/80 group-has-[[data-save-bar]]/sidebar-wrapper:hidden md:hidden"
    >
      <ul className="flex h-16 items-stretch gap-1 px-2">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  cell,
                  active
                    ? "text-orange-600 dark:text-orange-400"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="truncate">{t(item.titleKey)}</span>
              </Link>
            </li>
          );
        })}
        <li className="flex flex-1">
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            aria-expanded={openMobile}
            className={cn(
              cell,
              openMobile ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Menu className="size-5" aria-hidden />
            <span className="truncate">{t("menu")}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

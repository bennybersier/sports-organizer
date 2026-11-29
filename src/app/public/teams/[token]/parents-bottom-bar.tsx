"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Dumbbell, House, Swords, Users } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The parents' bottom bar, on phones: the team page's three sections and the
 * top of the page.
 *
 * Each button is a link to an anchor on the team page, so from a match or a
 * player it goes back to the team and lands on that section. On the team page
 * itself the button for the section in view lights up, as the app's bar does
 * for the page you are on.
 */
const SECTIONS = [
  { id: "matches", key: "barMatches", icon: Swords },
  { id: "training", key: "barTraining", icon: Dumbbell },
  { id: "squad", key: "barSquad", icon: Users },
  { id: "top", key: "barTeam", icon: House },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

export function ParentsBottomBar({ token }: { token: string }) {
  const t = useTranslations("publicTeam");
  const pathname = usePathname();
  const teamPath = `/public/teams/${token}`;
  const onTeamPage = pathname === teamPath;
  const [current, setCurrent] = useState<SectionId | null>(null);
  /*
    A section asked for — a button tapped, or #training in the address —
    stays lit until the person scrolls themselves. Near the foot of the page
    two short sections can both be on screen, and the page's own scrolling
    after a jump must not swap the one they chose for its neighbour.
  */
  const held = useRef(false);

  /*
    Which section is in view: the last one whose top has passed a line a third
    of the way down the screen. Recomputed on scroll rather than with an
    IntersectionObserver per card, because the cards are of very different
    heights and "most visible" picks the wrong one next to a long match list.

    Training and the squad are the last cards, and the page cannot scroll far
    enough for them to reach the line; scrolled to the very bottom, the last
    section on the page is the one in view.
  */
  useEffect(() => {
    if (!onTeamPage) return;
    const present = () =>
      SECTIONS.map((section) => section.id).filter((id) => document.getElementById(id));
    const update = () => {
      if (held.current) return;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const ids = present().filter((id) => id !== "top");
      if (atBottom && window.scrollY > 0 && ids.length > 0) {
        setCurrent(ids[ids.length - 1]);
        return;
      }
      const line = window.innerHeight / 3;
      let found: SectionId | null = null;
      for (const section of SECTIONS) {
        if (section.id === "top") continue;
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= line) found = section.id;
      }
      // Above every section the header card is what is in view.
      setCurrent(found ?? "top");
    };
    /*
      First reading on the next frame, once the browser has jumped to any
      #section in the address. Arriving with #training: that is the section
      asked for, even when the page cannot scroll it up to the line.
    */
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (!SECTIONS.some((section) => section.id === hash)) return false;
      held.current = true;
      setCurrent(hash as SectionId);
      return true;
    };
    const frame = requestAnimationFrame(() => {
      if (!fromHash()) update();
    });
    // A #section link followed from within the page, which does not reload it.
    const hashChanged = () => {
      fromHash();
    };
    // The person scrolling by hand is what releases a held section.
    const release = () => {
      held.current = false;
    };
    const keys = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
        release();
      }
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", keys);
    window.addEventListener("hashchange", hashChanged);
    return () => {
      window.removeEventListener("hashchange", hashChanged);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", keys);
    };
  }, [onTeamPage]);

  return (
    <nav
      aria-label={t("barLabel")}
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
    >
      <ul className="flex h-16 items-stretch gap-1 px-2">
        {SECTIONS.map((section) => {
          const active = onTeamPage && current === section.id;
          const Icon = section.icon;
          return (
            <li key={section.id} className="flex flex-1">
              <Link
                href={`${teamPath}#${section.id}`}
                aria-current={active ? "location" : undefined}
                onClick={() => {
                  if (!onTeamPage) return;
                  held.current = true;
                  setCurrent(section.id);
                }}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors",
                  active
                    ? "text-orange-600 dark:text-orange-400"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="truncate">{t(section.key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

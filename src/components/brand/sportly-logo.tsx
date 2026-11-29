import Image from "next/image";

import { cn } from "@/lib/utils";

/*
  Sportly's logo, from the SVGs in public/brand.

  Served as files rather than inlined: the logo's gradients are referenced by
  id, and two inline copies on one page (a sidebar and its mobile sheet, say)
  would share — or break — each other's definitions. As images they cannot.
  `unoptimized` because they are vectors already; the optimiser would only
  rasterise them.
*/

/** The athlete-and-shield symbol on its own, for small places. */
export function SportlyMark({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <Image
      src="/brand/sportly-mark.svg"
      alt=""
      aria-hidden
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0", className)}
    />
  );
}

/**
 * The full logo — symbol, SPORTLY and SPORTS MANAGER.
 *
 * The wordmark is navy, which disappears on the dark theme, so a copy with a
 * light wordmark takes over there. The theme is a class on <html>, so this is
 * CSS alone: nothing flickers while the theme loads.
 */
export function SportlyLogo({ className, width = 160 }: { className?: string; width?: number }) {
  // The trimmed artwork is 276 × 262.
  const height = Math.round((width * 262) / 276);
  return (
    <span className={cn("inline-flex", className)}>
      <Image
        src="/brand/sportly-logo.svg"
        alt="Sportly"
        width={width}
        height={height}
        unoptimized
        priority
        className="dark:hidden"
      />
      <Image
        src="/brand/sportly-logo-dark.svg"
        alt="Sportly"
        width={width}
        height={height}
        unoptimized
        priority
        className="hidden dark:block"
      />
    </span>
  );
}

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { AppSidebar } from "@/components/layout/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  AppBreadcrumb,
  BreadcrumbProvider,
} from "@/components/layout/app-breadcrumb";
import { GlobalSearch } from "@/components/layout/global-search";
import { StaffBanner } from "@/components/layout/staff-banner";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import {
  getAuthContext,
  getCurrentUser,
  getIsPlatformAdmin,
  getMemberships,
} from "@/server/auth/context";

/**
 * The authenticated app shell.
 *
 * Resolves the auth context once per request — user, active club, role and
 * fully-resolved permissions — and hands the permission set to the sidebar so
 * navigation matches what the user can actually do. Pages beneath still perform
 * their own `requirePermission` checks.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // All four are request-cached and resolve in the same round of reads.
  const [user, memberships, isPlatformAdmin, context] = await Promise.all([
    getCurrentUser(),
    getMemberships(),
    getIsPlatformAdmin(),
    getAuthContext(),
  ]);
  if (!user) redirect("/login");

  if (!context) {
    // Platform staff belong to no club, so the console — not the club picker —
    // is their home.
    if (isPlatformAdmin) redirect("/admin");
    if (memberships.length === 0) redirect("/no-access");
    // Belongs to several clubs but hasn't picked one (or the cookie is stale).
    redirect("/select-club");
  }

  const t = await getTranslations("common");
  const skipToContent = t("skipToContent");

  return (
    <SidebarProvider>
      {/*
        The sidebar carries ~15 links before the page content. Without this, a
        keyboard or screen-reader user tabs through all of them on every
        navigation.
      */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:shadow-lg focus:ring-2 focus:ring-ring"
      >
        {skipToContent}
      </a>

      <AppSidebar
        tenants={
          memberships.length > 0
            ? memberships.map((membership) => ({
                id: membership.tenantId,
                name: membership.tenantName,
                roleName: membership.roleName,
              }))
            : [
                {
                  id: context.tenant.id,
                  name: context.tenant.name,
                  roleName: context.role.name,
                },
              ]
        }
        activeTenantId={context.tenant.id}
        user={{
          name: user.fullName ?? user.email,
          email: user.email,
          avatarUrl: user.avatarUrl,
          role: context.role.name,
        }}
        permissions={[...context.permissions]}
        isActingAsStaff={context.isActingAsStaff}
      />

      <SidebarInset>
        <BreadcrumbProvider>
          <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <AppBreadcrumb club={context.tenant.name} />
            <GlobalSearch permissions={[...context.permissions]} />
          </header>
          {context.isActingAsStaff ? (
            <StaffBanner tenantName={context.tenant.name} />
          ) : null}
          {/*
            The register's save bar is `position: fixed`, so it is out of flow and
            sits on top of whatever the page ends with — on a phone that was the
            last two rows of a table, unreachable. `:has()` lets the shell reserve
            the room only while such a bar is actually on screen, rather than
            leaving a gap at the foot of every page in the app. The safe-area
            inset is the iPhone home indicator, which eats a further 34px.
          */}
          {/*
            On a phone the bottom bar covers the last 4rem of the screen, so
            that much is kept free under the page; the save bar, when it shows,
            takes the bar's place and needs a little more.
          */}
          <div
            id="main-content"
            tabIndex={-1}
            className="min-w-0 flex-1 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] has-[[data-save-bar]]:pb-[calc(6rem+env(safe-area-inset-bottom))] md:p-6"
          >
            {children}
          </div>
          <MobileBottomNav permissions={[...context.permissions]} />
        </BreadcrumbProvider>
      </SidebarInset>
    </SidebarProvider>
  );
}

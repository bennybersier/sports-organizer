import { hasPublicTeam } from "@/server/services/public-team-service";

import { ParentsBottomBar } from "./parents-bottom-bar";

/**
 * Around the team page and every match and player page under it: the phone's
 * bottom bar, and room for it at the foot of the page.
 *
 * Left out when the link itself is dead — revoked, mistyped — because every
 * button would lead back to the "link doesn't work" page. A missing match or
 * player under a working link keeps it: the way back to the team is exactly
 * what that page needs.
 */
export default async function PublicTeamLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!(await hasPublicTeam(token))) return children;

  return (
    <>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">{children}</div>
      <ParentsBottomBar token={token} />
    </>
  );
}

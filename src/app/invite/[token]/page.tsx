import { auth } from "@/auth";
import { InviteResponsePage } from "@/components/invites/invite-response-page";
import { SiteHeader } from "@/components/layout/site-header";

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const session = await auth();
  const { token } = await params;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <InviteResponsePage token={token} user={session?.user} />
    </main>
  );
}

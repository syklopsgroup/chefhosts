import { HostProfile } from "@/components/host-profile/host-profile";
import { SiteHeader } from "@/components/layout/site-header";

export const dynamic = "force-dynamic";

export default async function HostProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <HostProfile hostId={id} />
    </main>
  );
}

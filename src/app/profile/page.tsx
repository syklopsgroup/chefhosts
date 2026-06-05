import { prisma } from "@/lib/prisma";
import { logAuthDebug } from "@/lib/auth-config";
import { requireUser } from "@/lib/authz";
import { SiteHeader } from "@/components/layout/site-header";
import { ContactCard } from "@/components/profile/contact-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getPublicContactLinks } from "@/lib/contact";

export default async function ProfilePage() {
  const session = await requireUser();
  logAuthDebug("profile-access", {
    roles: session.user.roles,
    status: session.user.status,
    userId: session.user.id,
  });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      chefProfile: true,
      hostProfile: true,
      roles: true,
    },
  });

  if (!user) {
    return null;
  }

  const contactLinks = getPublicContactLinks({
    accountEmail: user.email,
    socialLinks: user.socialLinks,
  });

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-2xl font-semibold text-stone-950">
                  {(user.displayName ?? user.name ?? user.email ?? "U").slice(0, 1)}
                </div>
                <div>
                  <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
                    {user.displayName ?? user.name ?? user.email}
                  </h1>
                  <p className="mt-1 text-stone-600">
                    {[user.city, user.state].filter(Boolean).join(", ")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {user.roles.map((role) => (
                      <Badge key={role.id}>{role.role}</Badge>
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-6 leading-7 text-stone-700">
                {user.bio || "No bio added yet."}
              </p>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Profile details
                </h2>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Detail label="First name" value={user.firstName} />
                <Detail label="Last name" value={user.lastName} />
                <Detail label="Email" value={user.email} />
                <Detail label="Public contact" value={formatContactLinks(contactLinks)} />
                <Detail label="Cuisine specialties" value={user.cuisineSpecialties.join(", ")} />
                <Detail label="Hosting interests" value={user.hostingInterests.join(", ")} />
                <Detail label="Social links" value={formatSocialLinks(user.socialLinks)} />
              </CardContent>
            </Card>

            <ContactCard
              contacts={contactLinks}
              description="These are the contact methods currently visible on your public profiles."
            />

            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Chef Reputation
                </h2>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Detail label="Completed events" value="18" />
                <Detail label="Overall chef score" value="4.9" />
                <Detail label="Average dish score" value="4.8" />
                <Detail label="Top dishes" value="Scallop hand rolls, Yuzu custard" />
                <Detail label="Cuisine specialties" value={user.cuisineSpecialties.join(", ") || user.chefProfile?.cuisines.join(", ")} />
                <Detail label="Chef badges" value="Reliable prep, Guest favorite, Seasonal menu" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Host Reputation
                </h2>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Detail label="Completed hosted events" value="6" />
                <Detail label="Overall host score" value="4.8" />
                <Detail label="Kitchen quality score" value="4.7" />
                <Detail label="Communication score" value="4.9" />
                <Detail label="Ingredient readiness score" value="4.8" />
                <Detail label="Guest behavior score" value="4.8" />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: null | string | undefined;
}) {
  return (
    <div className="rounded-md border border-stone-200 p-3 text-sm">
      <p className="text-stone-500">{label}</p>
      <p className="mt-1 font-medium text-stone-950">{value || "—"}</p>
    </div>
  );
}

function formatSocialLinks(value: unknown) {
  if (!value || typeof value !== "object") {
    return "";
  }

  const links = value as Record<string, unknown>;

  return [links.instagram, links.website]
    .filter((link): link is string => typeof link === "string" && Boolean(link))
    .join(", ");
}

function formatContactLinks(contacts: { label: string }[]) {
  return contacts.map((contact) => contact.label).join(", ");
}

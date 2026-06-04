import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import {
  enableChefRoleAction,
  deleteOwnAccountAction,
  resendVerificationEmailAction,
  updateNotificationsAction,
  updatePasswordAction,
  updateProfileAction,
} from "@/lib/actions/account";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { MathChallengeFields } from "@/components/security/math-challenge-fields";
import { createMathChallenge } from "@/lib/security/server";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const session = await requireUser();
  const { error } = await searchParams;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { roles: true },
  });

  if (!user) {
    return null;
  }

  const notifications = parseNotifications(user.notificationPreferences);
  const resendChallenge = await createMathChallenge("resend-verification");

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Account settings</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Settings
        </h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          Edit your profile, password, and notification preferences.
        </p>

        <div className="mt-8 space-y-5">
          {error === "verify-email-required" ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              Please verify your email before using this feature.
            </div>
          ) : null}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Email verification
              </h2>
            </CardHeader>
            <CardContent>
              <Badge>{user.emailVerified ? "Verified" : "Unverified"}</Badge>
              <p className="mt-3 text-sm leading-6 text-stone-600">
                Verified email is required before creating events, submitting
                chef interests, sending invites, rating events, or enabling a
                chef profile.
              </p>
              {!user.emailVerified ? (
                <form action={resendVerificationEmailAction} className="mt-4 space-y-4">
                  <input name="email" type="hidden" value={user.email ?? ""} />
                  <MathChallengeFields challenge={resendChallenge} />
                  <Button type="submit" variant="outline">
                    Resend verification email
                  </Button>
                </form>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Profile information
              </h2>
            </CardHeader>
            <CardContent>
              <form action={updateProfileAction} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Profile photo URL" name="image" value={user.image ?? user.imageUrl ?? ""} />
                  <TextField label="First name" name="firstName" value={user.firstName ?? ""} />
                  <TextField label="Last name" name="lastName" value={user.lastName ?? ""} />
                  <TextField label="Display name" name="displayName" value={user.displayName ?? user.name ?? ""} />
                  <TextField label="City" name="city" value={user.city ?? ""} />
                  <TextField label="State" name="state" value={user.state ?? ""} />
                  <TextField label="Cuisine specialties" name="cuisineSpecialties" value={user.cuisineSpecialties.join(", ")} />
                  <TextField label="Hosting interests" name="hostingInterests" value={user.hostingInterests.join(", ")} />
                  <TextField label="Instagram" name="instagram" value={getSocial(user.socialLinks, "instagram")} />
                  <TextField label="Website" name="website" value={getSocial(user.socialLinks, "website")} />
                </div>
                <label className="block space-y-2 text-sm font-medium">
                  <span>Bio</span>
                  <textarea
                    className="min-h-28 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
                    defaultValue={user.bio ?? ""}
                    name="bio"
                  />
                </label>
                <Button type="submit">Save profile</Button>
              </form>
            </CardContent>
          </Card>

          {!user.roles.some((role) => role.role === "CHEF") ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Enable Chef role
                </h2>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm leading-6 text-stone-600">
                  Every account can host by default. Add Chef when you are ready
                  to create a chef profile, apply to cook, negotiate as chef,
                  and receive chef reputation.
                </p>
                <form action={enableChefRoleAction}>
                  <Button type="submit" variant="outline">
                    Add Chef role
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Password
              </h2>
            </CardHeader>
            <CardContent>
              <form action={updatePasswordAction} className="flex flex-col gap-4 sm:flex-row">
                <input
                  className="h-10 flex-1 rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                  name="password"
                  placeholder="New password, 8+ characters"
                  type="password"
                />
                <Button type="submit">Update password</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Notifications
              </h2>
            </CardHeader>
            <CardContent>
              <form action={updateNotificationsAction} className="space-y-3">
                <Checkbox checked={notifications.emailNotifications} label="Email notifications placeholder" name="emailNotifications" />
                <Checkbox checked={notifications.hostUpdates} label="Host updates" name="hostUpdates" />
                <Checkbox checked={notifications.chefUpdates} label="Chef updates" name="chefUpdates" />
                <Checkbox checked={notifications.guestInvites} label="Guest invites" name="guestInvites" />
                <Checkbox checked={notifications.dealUpdates} label="Deal updates" name="dealUpdates" />
                <Checkbox checked={notifications.eventReminders} label="Event reminders" name="eventReminders" />
                <Checkbox checked={notifications.ratingSummaries} label="Rating summaries" name="ratingSummaries" />
                <Checkbox checked={notifications.adminAlerts} label="Admin alerts placeholder" name="adminAlerts" />
                <Button type="submit" variant="outline">Save notifications</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Delete account
              </h2>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm leading-6 text-stone-600">
                This marks your account as deleted and anonymizes the login
                email. Marketplace records remain for event history.
              </p>
              <form action={deleteOwnAccountAction}>
                <Button type="submit" variant="outline">
                  Delete my account
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}

function TextField({
  label,
  name,
  value,
}: {
  label: string;
  name: string;
  value: string;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        defaultValue={value}
        name={name}
      />
    </label>
  );
}

function Checkbox({
  checked,
  label,
  name,
}: {
  checked: boolean;
  label: string;
  name: string;
}) {
  return (
    <label className="flex items-center gap-3 rounded-md border border-stone-200 p-3 text-sm">
      <input defaultChecked={checked} name={name} type="checkbox" />
      {label}
    </label>
  );
}

function parseNotifications(value: unknown) {
  const prefs = typeof value === "object" && value ? value as Record<string, boolean> : {};

  return {
    emailNotifications: prefs.emailNotifications ?? true,
    dealUpdates: prefs.dealUpdates ?? true,
    eventReminders: prefs.eventReminders ?? true,
    guestInvites: prefs.guestInvites ?? true,
    hostUpdates: prefs.hostUpdates ?? true,
    chefUpdates: prefs.chefUpdates ?? true,
    ratingSummaries: prefs.ratingSummaries ?? true,
    adminAlerts: prefs.adminAlerts ?? false,
  };
}

function getSocial(value: unknown, key: string) {
  if (!value || typeof value !== "object") {
    return "";
  }

  return String((value as Record<string, string>)[key] ?? "");
}

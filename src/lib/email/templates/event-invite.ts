import { createEmailTemplate } from "@/lib/email/templates/base";

export function eventInviteTemplate(eventTitle?: string, actionUrl?: string) {
  return createEmailTemplate({
    actionUrl,
    body: `You were invited to ${eventTitle ?? "a ChefHosts event"}. Open the invite to accept or decline.`,
    title: "Event invitation received",
  });
}

import { createEmailTemplate } from "@/lib/email/templates/base";

export function chefInterestSubmittedTemplate(
  eventTitle?: string,
  actorName = "A chef",
  actionUrl?: string,
) {
  return createEmailTemplate({
    actionUrl,
    body: `${actorName} submitted interest for ${eventTitle ?? "your event"}.`,
    title: "New chef interest submitted",
  });
}

import { createEmailTemplate } from "@/lib/email/templates/base";

export function chefInterestAcceptedTemplate(
  eventTitle?: string,
  actionUrl?: string,
) {
  return createEmailTemplate({
    actionUrl,
    body: `Your chef interest for ${eventTitle ?? "an event"} was accepted.`,
    title: "Interest accepted",
  });
}

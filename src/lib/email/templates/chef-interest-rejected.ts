import { createEmailTemplate } from "@/lib/email/templates/base";

export function chefInterestRejectedTemplate(
  eventTitle?: string,
  actionUrl?: string,
) {
  return createEmailTemplate({
    actionUrl,
    body: `Your chef interest for ${eventTitle ?? "an event"} was rejected.`,
    title: "Interest rejected",
  });
}

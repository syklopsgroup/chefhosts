import { createEmailTemplate } from "@/lib/email/templates/base";

export function eventCompletedTemplate(
  eventTitle?: string,
  actionUrl?: string,
) {
  return createEmailTemplate({
    actionUrl,
    body: `${eventTitle ?? "Your event"} was marked completed.`,
    title: "Event completed",
  });
}

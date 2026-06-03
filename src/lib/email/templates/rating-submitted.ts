import { createEmailTemplate } from "@/lib/email/templates/base";

export function ratingSubmittedTemplate(
  eventTitle?: string,
  actionUrl?: string,
) {
  return createEmailTemplate({
    actionUrl,
    body: `New anonymous ratings were submitted for ${eventTitle ?? "an event"}. Guest identity is not included.`,
    title: "Event rating submitted",
  });
}

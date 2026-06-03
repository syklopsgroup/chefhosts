import { createEmailTemplate } from "@/lib/email/templates/base";

export function dealAgreedTemplate(eventTitle?: string, actionUrl?: string) {
  return createEmailTemplate({
    actionUrl,
    body: `The deal for ${eventTitle ?? "your event"} was agreed. Mock payment statuses remain MVP-only.`,
    title: "Deal agreed",
  });
}

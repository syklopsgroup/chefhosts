import { createEmailTemplate } from "@/lib/email/templates/base";

export function accountCreatedTemplate(actionUrl?: string) {
  return createEmailTemplate({
    actionUrl,
    body: "Your ChefHosts account is ready. Every account can host; Chef can be enabled when you are ready to cook.",
    title: "Account created",
  });
}

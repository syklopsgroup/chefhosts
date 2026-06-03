import type { EmailProvider, SendEmailInput } from "@/lib/email/types";

export function createConsoleProvider(): EmailProvider {
  return {
    async send(input) {
      logConsoleEmail(input);

      return {
        success: true,
        provider: "console",
        messageId: `console_${Date.now()}`,
      };
    },
  };
}

function logConsoleEmail(input: SendEmailInput) {
  if (process.env.NODE_ENV === "production") {
    console.info("[chefhosts:email:console]", {
      subject: input.subject,
      to: input.to,
    });
    return;
  }

  console.info("[chefhosts:email:console]", {
    html: input.html,
    subject: input.subject,
    text: input.text,
    to: input.to,
  });
}

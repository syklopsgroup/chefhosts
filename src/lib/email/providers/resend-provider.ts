import { Resend } from "resend";
import type { EmailProvider } from "@/lib/email/types";

export function createResendProvider(): EmailProvider {
  return {
    async send(input) {
      if (!process.env.RESEND_API_KEY) {
        const message = "RESEND_API_KEY is required when EMAIL_PROVIDER=resend.";

        if (process.env.NODE_ENV === "production") {
          console.error("[chefhosts:email:resend]", message);
        }

        return {
          success: false,
          provider: "resend",
          error: message,
        };
      }

      const resend = new Resend(process.env.RESEND_API_KEY);
      const response = await resend.emails.send({
        from:
          process.env.RESEND_FROM ||
          process.env.EMAIL_FROM ||
          "ChefHosts <notifications@chefhosts.com>",
        html: input.html,
        replyTo: input.replyTo,
        subject: input.subject,
        text: input.text,
        to: input.to,
      });

      if (response.error) {
        return {
          success: false,
          provider: "resend",
          error: response.error.message,
        };
      }

      return {
        success: true,
        provider: "resend",
        messageId: response.data?.id,
      };
    },
  };
}

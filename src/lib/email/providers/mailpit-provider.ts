import nodemailer from "nodemailer";
import type { EmailProvider } from "@/lib/email/types";

export function createMailpitProvider(): EmailProvider {
  return {
    async send(input) {
      const transport = nodemailer.createTransport({
        auth: getSmtpAuth(),
        host: process.env.SMTP_HOST || "localhost",
        port: Number(process.env.SMTP_PORT || 1025),
        secure: process.env.SMTP_SECURE === "true",
      });

      const info = await transport.sendMail({
        from: process.env.EMAIL_FROM || "ChefHosts <no-reply@chefhosts.local>",
        html: input.html,
        replyTo: input.replyTo,
        subject: input.subject,
        text: input.text,
        to: input.to,
      });

      return {
        success: true,
        provider: "mailpit",
        messageId: info.messageId,
      };
    },
  };
}

function getSmtpAuth() {
  if (!process.env.SMTP_USER && !process.env.SMTP_PASSWORD) {
    return undefined;
  }

  return {
    pass: process.env.SMTP_PASSWORD,
    user: process.env.SMTP_USER,
  };
}

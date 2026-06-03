import { createConsoleProvider } from "@/lib/email/providers/console-provider";
import { createMailpitProvider } from "@/lib/email/providers/mailpit-provider";
import { createResendProvider } from "@/lib/email/providers/resend-provider";
import type {
  EmailProvider,
  SendEmailInput,
  SendEmailResult,
} from "@/lib/email/types";

export type { EmailProvider, SendEmailInput, SendEmailResult };

export async function sendEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  if (typeof window !== "undefined") {
    return {
      success: false,
      provider: "client",
      error: "Email sending is server-only.",
    };
  }

  const provider = selectEmailProvider();

  try {
    const result = await provider.send(input);

    if (!result.success) {
      logEmailFailure(input, result);
    }

    return result;
  } catch (error) {
    const result = {
      success: false,
      provider: getEmailProviderName(),
      error: error instanceof Error ? error.message : "Unknown email error",
    };

    logEmailFailure(input, result);
    return result;
  }
}

export function sendEmailSafely(input: SendEmailInput) {
  void sendEmail(input).catch((error) => {
    logEmailFailure(input, {
      success: false,
      provider: getEmailProviderName(),
      error: error instanceof Error ? error.message : "Unknown email error",
    });
  });
}

function selectEmailProvider(): EmailProvider {
  const provider = getEmailProviderName();

  if (provider === "mailpit") {
    return createMailpitProvider();
  }

  if (provider === "resend") {
    return createResendProvider();
  }

  return createConsoleProvider();
}

function getEmailProviderName() {
  const provider = process.env.EMAIL_PROVIDER?.toLowerCase();

  if (provider === "mailpit" || provider === "resend") {
    return provider;
  }

  return "console";
}

function logEmailFailure(input: SendEmailInput, result: SendEmailResult) {
  console.warn("[chefhosts:email:error]", {
    error: result.error,
    provider: result.provider,
    subject: input.subject,
    to: input.to,
  });
}

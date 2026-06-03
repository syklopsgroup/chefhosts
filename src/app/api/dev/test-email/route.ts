import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/send-email";
import { createEmailTemplate } from "@/lib/email/templates";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const fallbackRecipient =
    process.env.EMAIL_PROVIDER === "resend"
      ? "delivered@resend.dev"
      : "test@example.com";
  const to = searchParams.get("to") || fallbackRecipient;
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const template = createEmailTemplate({
    actionUrl: `${appUrl}/dashboard`,
    body: "This is a ChefHosts development email test using the currently configured provider.",
    title: "ChefHosts test email",
  });

  const result = await sendEmail({
    html: template.html,
    subject: template.subject,
    text: template.text,
    to,
  });

  return NextResponse.json(result);
}

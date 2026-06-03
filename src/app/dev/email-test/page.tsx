import { notFound } from "next/navigation";
import { sendEmail } from "@/lib/email/send-email";
import { createEmailTemplate } from "@/lib/email/templates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

type EmailTestPageProps = {
  searchParams: Promise<{
    to?: string;
  }>;
};

export default async function EmailTestPage({
  searchParams,
}: EmailTestPageProps) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const { to } = await searchParams;
  const result = to ? await sendTestEmail(to) : null;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-6 py-10">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
          Development email
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-stone-950">
          Test ChefHosts email delivery
        </h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          Send a test email through the configured provider. Use Mailpit locally
          or Resend when production credentials are configured.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-stone-950">
            Send test email
          </h2>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 sm:grid-cols-[1fr_auto]" method="get">
            <label className="grid gap-2 text-sm font-medium text-stone-700">
              Recipient
              <input
                className="rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-950 outline-none focus:border-amber-700"
                defaultValue={to ?? defaultRecipient()}
                name="to"
                placeholder="test@example.com"
                type="email"
              />
            </label>
            <Button className="self-end" type="submit">
              Send
            </Button>
          </form>
        </CardContent>
      </Card>

      {result ? (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Provider result
            </h2>
          </CardHeader>
          <CardContent>
            <pre className="overflow-auto rounded-md bg-stone-950 p-4 text-sm text-stone-50">
              {JSON.stringify(result, null, 2)}
            </pre>
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}

async function sendTestEmail(to: string) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";
  const template = createEmailTemplate({
    actionUrl: `${appUrl}/dashboard`,
    body: "This is a ChefHosts development email test using the currently configured provider.",
    title: "ChefHosts test email",
  });

  return sendEmail({
    html: template.html,
    subject: template.subject,
    text: template.text,
    to,
  });
}

function defaultRecipient() {
  return process.env.EMAIL_PROVIDER === "resend"
    ? "delivered@resend.dev"
    : "test@example.com";
}

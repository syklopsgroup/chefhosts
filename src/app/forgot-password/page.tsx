import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-md px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Placeholder</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Forgot password
        </h1>
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Password reset coming soon
            </h2>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-stone-600">
              The MVP has email/password accounts, but email delivery for secure
              password reset links is not wired yet.
            </p>
            <Button asChild className="mt-5" variant="outline">
              <Link href="/login">Back to login</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

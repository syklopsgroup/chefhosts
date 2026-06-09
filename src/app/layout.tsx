import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.AUTH_URL ??
  process.env.NEXTAUTH_URL ??
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "ChefHosts",
    template: "%s | ChefHosts",
  },
  description:
    "ChefHosts connects hosts, chefs, and invited guests for private dining events.",
  openGraph: {
    title: "ChefHosts",
    description:
      "Private dining tools for hosts, chefs, and invited guests.",
    images: ["/images/events/private-table.png"],
    siteName: "ChefHosts",
    type: "website",
  },
  robots: {
    follow: true,
    index: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

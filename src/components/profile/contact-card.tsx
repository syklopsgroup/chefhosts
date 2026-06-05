import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { PublicContactLink } from "@/lib/contact";

export function ContactCard({
  contacts,
  description = "Preferred ways to contact this member.",
  title = "Contact",
}: {
  contacts: PublicContactLink[];
  description?: string;
  title?: string;
}) {
  if (contacts.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">{title}</h2>
        <p className="text-sm leading-6 text-stone-600">{description}</p>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {contacts.map((contact) => (
          <a
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-950 transition hover:border-stone-400 hover:bg-stone-50"
            href={contact.href}
            key={`${contact.type}-${contact.label}`}
            rel={contact.type === "instagram" ? "noreferrer" : undefined}
            target={contact.type === "instagram" ? "_blank" : undefined}
          >
            {contact.label}
          </a>
        ))}
      </CardContent>
    </Card>
  );
}

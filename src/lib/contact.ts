export type PublicContactLink = {
  href: string;
  label: string;
  type: "email" | "instagram";
};

type SocialLinks = Record<string, unknown>;

export function getPublicContactLinks({
  accountEmail,
  socialLinks,
}: {
  accountEmail?: null | string;
  socialLinks: unknown;
}) {
  const links = parseSocialLinks(socialLinks);
  const contactEmail = String(links.contactEmail || accountEmail || "").trim();
  const instagram = normalizeInstagram(
    String(links.contactInstagram || links.instagram || "").trim(),
  );
  const contactLinks: PublicContactLink[] = [];

  if (links.showContactEmail === true && contactEmail) {
    contactLinks.push({
      href: `mailto:${contactEmail}`,
      label: contactEmail,
      type: "email",
    });
  }

  if (links.showContactInstagram === true && instagram) {
    contactLinks.push({
      href: `https://instagram.com/${instagram}`,
      label: `@${instagram}`,
      type: "instagram",
    });
  }

  return contactLinks;
}

export function normalizeInstagram(value: string) {
  return value
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0]
    .trim();
}

function parseSocialLinks(value: unknown): SocialLinks {
  if (!value || typeof value !== "object") {
    return {};
  }

  return value as SocialLinks;
}

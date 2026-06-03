export type EmailTemplate = {
  subject: string;
  text: string;
  html: string;
};

export type TemplateInput = {
  actionUrl?: string;
  body: string;
  eyebrow?: string;
  title: string;
};

export function createEmailTemplate({
  actionUrl,
  body,
  eyebrow = "ChefHosts",
  title,
}: TemplateInput): EmailTemplate {
  const actionText = actionUrl ? `\n\nOpen in ChefHosts: ${actionUrl}` : "";

  return {
    subject: title,
    text: `${eyebrow}\n\n${title}\n\n${body}${actionText}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; background:#fafaf9; padding:32px;">
        <div style="max-width:640px; margin:0 auto; background:white; border:1px solid #e7e5e4; border-radius:10px; padding:28px;">
          <p style="margin:0 0 12px; color:#78716c; font-size:12px; letter-spacing:.08em; text-transform:uppercase;">${escapeHtml(eyebrow)}</p>
          <h1 style="margin:0 0 16px; color:#1c1917; font-size:24px; line-height:1.25;">${escapeHtml(title)}</h1>
          <p style="margin:0; color:#57534e; font-size:15px; line-height:1.7;">${escapeHtml(body)}</p>
          ${
            actionUrl
              ? `<p style="margin:24px 0 0;"><a href="${escapeHtml(actionUrl)}" style="display:inline-block; background:#1c1917; color:white; text-decoration:none; padding:10px 14px; border-radius:6px;">Open in ChefHosts</a></p>`
              : ""
          }
        </div>
      </div>
    `,
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export const authUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;

export const authSecret =
  process.env.AUTH_SECRET ??
  process.env.NEXTAUTH_SECRET ??
  (process.env.NODE_ENV === "production" ? undefined : "chefhosts-dev-secret");

export const useSecureAuthCookies =
  authUrl?.startsWith("https://") || process.env.NODE_ENV === "production";

export const authSessionCookieName = `${useSecureAuthCookies ? "__Secure-" : ""}authjs.session-token`;

export const authDebugEnabled =
  process.env.AUTH_DEBUG === "true" || process.env.CHEFHOSTS_AUTH_DEBUG === "true";

export function logAuthDebug(
  event: string,
  metadata: Record<string, unknown> = {},
) {
  if (!authDebugEnabled) {
    return;
  }

  console.info("[chefhosts:auth]", {
    ...metadata,
    authUrlConfigured: Boolean(authUrl),
    event,
    nodeEnv: process.env.NODE_ENV,
    secureCookies: useSecureAuthCookies,
    sessionCookie: authSessionCookieName,
  });
}

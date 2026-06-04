export const emailVerificationTtlMs = 24 * 60 * 60 * 1000;
export const mathChallengeTtlMs = 15 * 60 * 1000;

export type MathChallengeView = {
  id: string;
  prompt: string;
};

export type RateLimitInput = {
  key: string;
  action: string;
  limit: number;
  windowSeconds: number;
  userId?: string;
};

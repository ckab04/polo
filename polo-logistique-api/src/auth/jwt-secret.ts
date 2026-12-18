const DEV_FALLBACK = 'polo-secret-change-me';

/**
 * JWT signing secret. In production a real JWT_SECRET is mandatory:
 * with the public fallback anyone could forge valid tokens.
 */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return DEV_FALLBACK;
}

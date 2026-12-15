import dotenv from 'dotenv';

dotenv.config({ quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env (locally) or set it as a CI secret.`,
    );
  }
  return value;
}

/**
 * Single place for configuration. Tests never read process.env directly,
 * so a missing secret fails fast with a clear message instead of a confusing 403.
 */
export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://automationintesting.online',
  get adminUsername(): string {
    return required('ADMIN_USERNAME');
  },
  get adminPassword(): string {
    return required('ADMIN_PASSWORD');
  },
};

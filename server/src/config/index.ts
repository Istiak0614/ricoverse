// server/src/config/index.ts
// Loads .env once, validates it with Zod, and exports a typed config object.
// If a required variable is missing, the server stops at startup with a clear message.
import 'dotenv/config';
import { z } from 'zod';

const secret = (name: string) =>
  z
    .string({ error: `${name} is required — copy .env.example to .env` })
    .min(32, `${name} must be at least 32 characters (run: npm run secret)`);

/** `KEY=` (empty) in .env means "not set" */
const optionalUrl = z.preprocess((v) => (v === '' ? undefined : v), z.url().optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z
    .string({ error: 'DATABASE_URL is required — copy .env.example to .env' })
    .min(1, 'DATABASE_URL is required'),
  CLIENT_URLS: z.string().default('http://localhost:5173'),

  // Auth (WEB-3)
  JWT_ACCESS_SECRET: secret('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: secret('JWT_REFRESH_SECRET'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(8).max(14).default(10),

  // Used only by `npm run seed:admin`
  ADMIN_NAME: z.string().default('RICOVERSE Admin'),
  ADMIN_EMAIL: z.email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),

  // Image uploads (WEB-4). Optional: without them, uploads answer 503 and everything else works.
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_FOLDER: z.string().default('ricoverse'),

  // Public address of THIS API — SSLCommerz sends customers and payment notices back here (WEB-8)
  SERVER_URL: optionalUrl,

  // Online payment (WEB-8). Optional: without a store id + password, "Pay online" stays switched off.
  SSLCOMMERZ_STORE_ID: z.string().trim().optional(),
  SSLCOMMERZ_STORE_PASSWORD: z.string().trim().optional(),
  SSLCOMMERZ_IS_LIVE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  // Only for local testing with `npm run fake:sslcommerz` (e.g. http://localhost:5050)
  SSLCOMMERZ_BASE_URL: optionalUrl,
  // Sent as the customer's email when an account only has a phone number
  SSLCOMMERZ_FALLBACK_EMAIL: z.email().default('orders@ricoverse.com'),
  // Unpaid online orders are cancelled (and their stock released) after this many minutes
  PAYMENT_TIMEOUT_MINUTES: z.coerce
    .number()
    .int()
    .min(5)
    .max(24 * 60)
    .default(30),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

const env = parsed.data;

if (env.NODE_ENV === 'production' && env.SSLCOMMERZ_BASE_URL) {
  console.error('SSLCOMMERZ_BASE_URL is for local testing only — remove it in production.');
  process.exit(1);
}

const sslcommerzBaseUrl =
  env.SSLCOMMERZ_BASE_URL ??
  (env.SSLCOMMERZ_IS_LIVE ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com');

export const config = {
  env: env.NODE_ENV,
  isProduction: env.NODE_ENV === 'production',
  port: env.PORT,
  databaseUrl: env.DATABASE_URL,
  clientUrls: env.CLIENT_URLS.split(',').map((url) => url.trim()),
  /** The shop's public address, for sitemap and share links: the first CLIENT_URLS entry (CR-3) */
  siteUrl: env.CLIENT_URLS.split(',')[0].trim().replace(/\/+$/, ''),
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  },
  bcryptSaltRounds: env.BCRYPT_SALT_ROUNDS,
  admin: {
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  },
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
    folder: env.CLOUDINARY_FOLDER,
    isConfigured: Boolean(
      env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
    ),
  },
  serverUrl: (env.SERVER_URL ?? `http://localhost:${env.PORT}`).replace(/\/$/, ''),
  sslcommerz: {
    storeId: env.SSLCOMMERZ_STORE_ID,
    storePassword: env.SSLCOMMERZ_STORE_PASSWORD,
    isLive: env.SSLCOMMERZ_IS_LIVE,
    baseUrl: sslcommerzBaseUrl.replace(/\/$/, ''),
    fallbackEmail: env.SSLCOMMERZ_FALLBACK_EMAIL,
    isConfigured: Boolean(env.SSLCOMMERZ_STORE_ID && env.SSLCOMMERZ_STORE_PASSWORD),
  },
  paymentTimeoutMinutes: env.PAYMENT_TIMEOUT_MINUTES,
} as const;

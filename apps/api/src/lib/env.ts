// apps/api/src/lib/env.ts
import "dotenv/config";
import { z } from "zod";

const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    DATABASE_URL: z.string().min(1),
    SITE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    SHOP_NAME: z.string().min(1).default("My Shop"),
    GMAIL_USER: z.email(),
    // Google shows the app password with spaces, so remove them
    GMAIL_APP_PASSWORD: z
        .string()
        .transform((value) => value.replaceAll(" ", ""))
        .pipe(z.string().length(16)),
    CLOUDINARY_CLOUD_NAME: z.string().min(1),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),
});

// Fail at startup if a value is missing or invalid
export const env = schema.parse(process.env);
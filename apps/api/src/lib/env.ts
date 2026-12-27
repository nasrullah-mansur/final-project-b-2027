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
});

// Fail at startup if a value is missing or invalid
export const env = schema.parse(process.env);
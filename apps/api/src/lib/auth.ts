import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { env } from "./env";
import { prisma } from "./prisma";

import { APIError } from "better-auth/api";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const CLIENT_IP_HEADER = "x-client-ip";

export const auth = betterAuth({
    baseURL: env.SITE_URL,
    basePath: "/api/v1/auth",
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.SITE_URL],
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
    user: {
        additionalFields: {
            // input: false means a client can never set these fields
            role: {
                type: ["CUSTOMER", "STAFF", "MANAGER", "ADMIN"],
                required: false,
                defaultValue: "CUSTOMER",
                input: false,
            },
            isActive: { type: "boolean", required: false, defaultValue: true, input: false },
        },
    },
    session: {
        expiresIn: 30 * DAY,
        // Without this, a refresh would extend the 12-hour staff session to 30 days
        disableSessionRefresh: true,
    },
    databaseHooks: {
        session: {
            create: {
                before: async (session) => {
                    const user = await prisma.user.findUniqueOrThrow({
                        where: { id: session.userId },
                        select: { role: true, isActive: true },
                    });
                    if (!user.isActive) {
                        throw new APIError("FORBIDDEN", {
                            code: "ACCOUNT_DISABLED",
                            message: "This account is disabled",
                        });
                    }
                    if (user.role === "CUSTOMER") return;
                    return { data: { ...session, expiresAt: new Date(Date.now() + 12 * HOUR * 1000) } };
                },
            },
        },
    },
    advanced: {
        database: { generateId: "uuid" },
        ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
    },
});

export type AuthUser = typeof auth.$Infer.Session.user;
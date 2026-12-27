import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import { auth, type AuthUser } from "../lib/auth";
import { catchAsync } from "../lib/catch-async";
import { AppError } from "../lib/errors";
import { hasPermission, type Permission } from "../lib/permissions";

declare global {
    namespace Express {
        interface Request {
            user: AuthUser; // only set after requireAuth
        }
    }
}

export const requireAuth = catchAsync(async (req, _res, next) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session || !session.user.isActive) throw new AppError("UNAUTHENTICATED");
    req.user = session.user;
    next();
});

export const requirePermission = (permission: Permission): RequestHandler[] => [
    requireAuth,
    (req, _res, next) => {
        const allowed = hasPermission(req.user.role ?? "CUSTOMER", permission);
        next(allowed ? undefined : new AppError("FORBIDDEN"));
    },
];
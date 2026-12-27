import type { RequestHandler } from "express";
import { CLIENT_IP_HEADER } from "../lib/auth";
import { env } from "../lib/env";
import { AppError } from "../lib/errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const SITE_ORIGIN = new URL(env.SITE_URL).origin;

// Overwrites any value sent by the client, so the rate limit cannot be bypassed
export const setClientIp: RequestHandler = (req, _res, next) => {
    req.headers[CLIENT_IP_HEADER] = req.ip ?? "";
    next();
};

export const checkOrigin: RequestHandler = (req, _res, next) => {
    if (SAFE_METHODS.has(req.method) || req.headers.origin === SITE_ORIGIN) return next();
    next(new AppError("FORBIDDEN", "Invalid origin"));
};
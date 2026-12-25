// apps/api/src/middleware/error-handler.ts
import type { ErrorRequestHandler, RequestHandler } from "express";
import { z, ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { AppError } from "../lib/errors";

export const notFound: RequestHandler = (_req, _res, next) => {
    next(new AppError("NOT_FOUND"));
};

function toAppError(err: unknown): AppError {
    if (err instanceof AppError) return err;
    if (err instanceof ZodError) return new AppError("VALIDATION_ERROR");

    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") return new AppError("DUPLICATE");
        if (err.code === "P2025") return new AppError("NOT_FOUND");
    }

    // Malformed JSON or a body that is too large
    const status = (err as { status?: number } | null)?.status;
    if (status === 400 || status === 413) return new AppError("VALIDATION_ERROR");

    return new AppError("INTERNAL_ERROR");
}

export const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    const error = toAppError(err);
    if (error.status >= 500) console.error(req.method, req.path, err);

    res.status(error.status).json({
        error: {
            code: error.code,
            message: error.message,
            ...(err instanceof ZodError && { fields: z.flattenError(err).fieldErrors }),
        },
    });
};
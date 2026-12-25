// apps/api/src/lib/errors.ts
import { ERROR_CODES, type ErrorCode } from "@shop/shared";

export class AppError extends Error {
    readonly status: number;

    constructor(
        readonly code: ErrorCode,
        message: string = ERROR_CODES[code].message,
    ) {
        super(message);
        this.status = ERROR_CODES[code].status;
    }
}
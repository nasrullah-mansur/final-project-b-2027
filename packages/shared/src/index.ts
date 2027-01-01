// packages/shared/src/error-codes.ts
export const ERROR_CODES = {
    VALIDATION_ERROR: { status: 400, message: "Invalid input" },
    COUPON_INVALID: { status: 400, message: "This coupon cannot be used" },
    UNAUTHENTICATED: { status: 401, message: "Please log in first" },
    FORBIDDEN: { status: 403, message: "You do not have permission to do this" },
    NOT_FOUND: { status: 404, message: "Not found" },
    DUPLICATE: { status: 409, message: "This already exists" },
    OUT_OF_STOCK: { status: 409, message: "Not enough stock" },
    INVALID_STATUS: { status: 409, message: "This action is not allowed in the current status" },
    TOO_MANY_REQUESTS: { status: 429, message: "Please try again later" },
    INTERNAL_ERROR: { status: 500, message: "Something went wrong on the server" },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;


export * from "./auth";
export * from "./category";
export * from "./product";
export * from "./upload";


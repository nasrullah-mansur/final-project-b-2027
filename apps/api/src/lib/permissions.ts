import type { Role } from "../../generated/prisma/enums";

const STAFF = ["orders:read", "orders:update", "customers:read", "reviews:moderate"] as const;

const MANAGER = [
    ...STAFF,
    "products:write",
    "inventory:write",
    "coupons:write",
    "content:write",
    "reports:read",
] as const;

const ADMIN = [...MANAGER, "orders:refund", "users:manage", "settings:manage", "audit:read"] as const;

export type Permission = (typeof ADMIN)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
    CUSTOMER: [],
    STAFF,
    MANAGER,
    ADMIN,
};

export const hasPermission = (role: Role, permission: Permission) =>
    ROLE_PERMISSIONS[role].includes(permission);
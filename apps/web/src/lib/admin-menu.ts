export type AdminMenuItem = { slug: string; label: string; permission: string };

export const ADMIN_MENU: AdminMenuItem[] = [
    { slug: "", label: "Dashboard", permission: "orders:read" },
    { slug: "orders", label: "Orders", permission: "orders:read" },
    { slug: "products", label: "Products", permission: "products:write" },
    { slug: "categories", label: "Categories", permission: "products:write" },
    { slug: "inventory", label: "Inventory", permission: "inventory:write" },
    { slug: "coupons", label: "Coupons", permission: "coupons:write" },
    { slug: "customers", label: "Customers", permission: "customers:read" },
    { slug: "reviews", label: "Reviews", permission: "reviews:moderate" },
    { slug: "banners", label: "Banners", permission: "content:write" },
    { slug: "reports", label: "Reports", permission: "reports:read" },
    { slug: "users", label: "Staff", permission: "users:manage" },
    { slug: "settings", label: "Settings", permission: "settings:manage" },
    { slug: "audit-logs", label: "Audit log", permission: "audit:read" },
];

export const getAdminPath = (slug: string) => (slug ? `/admin/${slug}` : "/admin");
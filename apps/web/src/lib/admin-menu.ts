import {
    Boxes,
    ChartLine,
    FolderTree,
    GalleryHorizontal,
    History,
    LayoutDashboard,
    Package,
    Settings,
    ShoppingCart,
    Star,
    TicketPercent,
    UserCog,
    Users,
    type LucideIcon,
} from "lucide-react";

export type AdminMenuItem = { slug: string; label: string; permission: string; icon: LucideIcon };

export const ADMIN_MENU: AdminMenuItem[] = [
    { slug: "", label: "Dashboard", permission: "orders:read", icon: LayoutDashboard },
    { slug: "orders", label: "Orders", permission: "orders:read", icon: ShoppingCart },
    { slug: "products", label: "Products", permission: "products:write", icon: Package },
    { slug: "categories", label: "Categories", permission: "products:write", icon: FolderTree },
    { slug: "inventory", label: "Inventory", permission: "inventory:write", icon: Boxes },
    { slug: "coupons", label: "Coupons", permission: "coupons:write", icon: TicketPercent },
    { slug: "customers", label: "Customers", permission: "customers:read", icon: Users },
    { slug: "reviews", label: "Reviews", permission: "reviews:moderate", icon: Star },
    { slug: "banners", label: "Banners", permission: "content:write", icon: GalleryHorizontal },
    { slug: "reports", label: "Reports", permission: "reports:read", icon: ChartLine },
    { slug: "users", label: "Staff", permission: "users:manage", icon: UserCog },
    { slug: "settings", label: "Settings", permission: "settings:manage", icon: Settings },
    { slug: "audit-logs", label: "Audit log", permission: "audit:read", icon: History },
];

export const getAdminPath = (slug: string) => (slug ? `/admin/${slug}` : "/admin");
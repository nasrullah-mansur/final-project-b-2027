import { AdminNavLink } from "@/components/admin/admin-nav-link";
import { ADMIN_MENU, getAdminPath } from "@/lib/admin-menu";
import { fetchMe } from "@/lib/get-me";

export async function AdminNav() {
    const me = await fetchMe();
    if (!me) return null;

    const items = ADMIN_MENU.filter((item) => me.permissions.includes(item.permission));

    return (
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto md:flex-col">
            {items.map((item) => (
                <AdminNavLink key={item.slug} href={getAdminPath(item.slug)} label={item.label} icon={<item.icon aria-hidden="true" className="size-4 shrink-0" />} />
            ))}
        </nav>
    );
}
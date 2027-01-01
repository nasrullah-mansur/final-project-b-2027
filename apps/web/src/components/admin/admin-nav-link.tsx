"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function AdminNavLink({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
    const pathname = usePathname();
    const isActive = href === "/admin" ? pathname === href : pathname.startsWith(href);

    return (
        <Link
            href={href}
            aria-current={isActive ? "page" : undefined}
            className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
        >
            {icon}
            {label}
        </Link>
    );
}
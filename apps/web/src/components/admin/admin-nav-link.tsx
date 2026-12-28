"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavLink({ href, label }: { href: string; label: string }) {
    const pathname = usePathname();
    const isActive = href === "/admin" ? pathname === href : pathname.startsWith(href);

    return (
        <Link
            href={href}
            aria-current={isActive ? "page" : undefined}
            className="block whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-gray-100 aria-[current=page]:bg-gray-900 aria-[current=page]:text-white"
        >
            {label}
        </Link>
    );
}
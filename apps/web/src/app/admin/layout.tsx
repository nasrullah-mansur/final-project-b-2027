import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/auth/logout-button";
import { Brand } from "@/components/brand";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-dvh w-full flex-col md:flex-row">
            <aside className="space-y-4 border-b p-4 md:w-56 md:shrink-0 md:border-r md:border-b-0">
                <Brand />
                <Suspense fallback={<p>Loading...</p>}>
                    <AdminNav />
                </Suspense>
                <LogoutButton />
            </aside>
            <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
        </div>
    );
}
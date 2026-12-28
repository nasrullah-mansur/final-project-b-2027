import { RequirePermission } from "@/components/admin/require-permission";
import { ADMIN_MENU, getAdminPath } from "@/lib/admin-menu";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type SectionProps = { params: Promise<{ section: string }> };

async function Section({ params }: SectionProps) {
    const { section } = await params;
    const item = ADMIN_MENU.find(({ slug }) => slug === section);
    if (!item) notFound();

    return (
        <RequirePermission permission={item.permission} path={getAdminPath(item.slug)}>
            <h1 className="mb-2 text-2xl font-semibold">{item.label}</h1>
            <p>This page is not built yet.</p>
        </RequirePermission>
    );
}

// Temporary page for sections that are not built yet
export default function AdminSectionPage({ params }: SectionProps) {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <Section params={params} />
        </Suspense>
    );
}
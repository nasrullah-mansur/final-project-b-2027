import { PageLoading } from "@/components/loading";
import { getMe } from "@/lib/get-me";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

type PermissionCheckProps = { permission: string; path: string; children: ReactNode };

async function PermissionCheck({ permission, path, children }: PermissionCheckProps) {
    const me = await getMe(path);
    if (me.role === "CUSTOMER") redirect("/account");
    if (!me.permissions.includes(permission)) {
        return <p role="alert">You do not have permission to view this page.</p>;
    }
    return children;
}

type RequirePermissionProps = PermissionCheckProps & { fallback?: ReactNode };

export function RequirePermission({ fallback = <PageLoading />, ...props }: RequirePermissionProps) {
    return (
        <Suspense fallback={fallback}>
            <PermissionCheck {...props} />
        </Suspense>
    );
}
import { getMe } from "@/lib/get-me";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

type RequirePermissionProps = { permission: string; path: string; children: ReactNode };

async function PermissionCheck({ permission, path, children }: RequirePermissionProps) {
    const me = await getMe(path);
    if (me.role === "CUSTOMER") redirect("/account");
    if (!me.permissions.includes(permission)) {
        return <p role="alert">You do not have permission to view this page.</p>;
    }
    return children;
}

export function RequirePermission(props: RequirePermissionProps) {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <PermissionCheck {...props} />
        </Suspense>
    );
}
"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
    const router = useRouter();
    const [isPending, setIsPending] = useState(false);
    const [message, setMessage] = useState("");

    async function handleLogout() {
        setIsPending(true);
        setMessage("");
        const { error } = await authClient.signOut();
        if (error) {
            setMessage(getAuthErrorMessage(error));
            setIsPending(false);
            return;
        }
        setIsPending(false);
        router.replace("/login");
        router.refresh();
    }

    return (
        <div className="space-y-2">
            <Button type="button" variant="outline" onClick={handleLogout} disabled={isPending}>
                {isPending ? "Logging out..." : "Log out"}
            </Button>
            {message && (
                <p role="alert" className="text-sm text-red-600">
                    {message}
                </p>
            )}
        </div>
    );
}
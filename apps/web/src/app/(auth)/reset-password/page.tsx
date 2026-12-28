import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Set a new password", referrer: "no-referrer" };

export default function ResetPasswordPage() {
    return (
        <>
            <h1 className="text-2xl font-semibold">Set a new password</h1>
            <Suspense fallback={<p>Loading...</p>}>
                <ResetPasswordForm />
            </Suspense>
        </>
    );
}
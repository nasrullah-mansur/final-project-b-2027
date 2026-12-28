import { LoginForm } from "@/components/auth/login-form";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
    return (
        <>
            <h1 className="text-2xl font-semibold">Log in</h1>
            <Suspense fallback={<p>Loading...</p>}>
                <LoginForm />
            </Suspense>
        </>
    );
}
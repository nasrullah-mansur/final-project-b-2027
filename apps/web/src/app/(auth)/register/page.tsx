import { RegisterForm } from "@/components/auth/register-form";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
    return (
        <>
            <h1 className="text-2xl font-semibold">Create account</h1>
            <Suspense fallback={<p>Loading...</p>}>
                <RegisterForm />
            </Suspense>
        </>
    );
}
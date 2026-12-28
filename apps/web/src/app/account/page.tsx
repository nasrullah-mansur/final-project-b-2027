import { LogoutButton } from "@/components/auth/logout-button";
import { getMe } from "@/lib/get-me";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "My account" };

async function Profile() {
    const me = await getMe("/account");

    return (
        <dl className="space-y-3">
            <div>
                <dt className="text-sm text-gray-500">Name</dt>
                <dd>{me.name}</dd>
            </div>
            <div>
                <dt className="text-sm text-gray-500">Email</dt>
                <dd>{me.email}</dd>
            </div>
            <div>
                <dt className="text-sm text-gray-500">Role</dt>
                <dd>{me.role}</dd>
            </div>
        </dl>
    );
}

export default function AccountPage() {
    return (
        <main className="mx-auto w-full max-w-xl space-y-6 px-4 py-10">
            <h1 className="text-2xl font-semibold">My account</h1>
            <Suspense fallback={<p>Loading...</p>}>
                <Profile />
            </Suspense>
            <LogoutButton />
        </main>
    );
}
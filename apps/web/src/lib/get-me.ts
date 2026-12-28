import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import "server-only";


export type Me = {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    phoneNumber: string | null;
    role: "CUSTOMER" | "STAFF" | "MANAGER" | "ADMIN";
    permissions: string[];
};

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// cache() means the menu and the page share one request
export const fetchMe = cache(async (): Promise<Me | null> => {
    const cookieStore = await cookies();
    const res = await fetch(`${API_URL}/api/v1/me`, {
        headers: { cookie: cookieStore.toString() },
        cache: "no-store",
    });

    if (res.status === 401) return null;
    if (!res.ok) throw new Error(`GET /me failed with status ${res.status}`);

    const { data } = (await res.json()) as { data: Me };
    return data;
});

export async function getMe(currentPath: string): Promise<Me> {
    const me = await fetchMe();
    if (!me) redirect(`/login?next=${encodeURIComponent(currentPath)}`);
    return me;
}
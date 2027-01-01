import type { PageMeta } from "@shop/shared";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import "server-only";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// For private data only: sends the user's cookie and is never cached
async function request<T>(path: string): Promise<T> {
    const cookieStore = await cookies();
    const res = await fetch(`${API_URL}/api/v1${path}`, {
        headers: { cookie: cookieStore.toString() },
        cache: "no-store",
    });
    if (res.status === 404) notFound();
    if (!res.ok) throw new Error(`GET ${path} failed with status ${res.status}`);
    return (await res.json()) as T;
}

export async function apiGet<T>(path: string): Promise<T> {
    const { data } = await request<{ data: T }>(path);
    return data;
}

// For lists with pages: also returns the page number and the total
export function apiGetPage<T>(path: string) {
    return request<{ data: T[]; meta: PageMeta }>(path);
}

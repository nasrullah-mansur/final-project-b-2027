import { cookies } from "next/headers";
import "server-only";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// For private data only: sends the user's cookie and is never cached
export async function apiGet<T>(path: string): Promise<T> {
    const cookieStore = await cookies();
    const res = await fetch(`${API_URL}/api/v1${path}`, {
        headers: { cookie: cookieStore.toString() },
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`GET ${path} failed with status ${res.status}`);

    const { data } = (await res.json()) as { data: T };
    return data;
}
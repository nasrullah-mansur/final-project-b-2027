type ApiErrorBody = { error?: { code?: string; message?: string } };

export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string,
    ) {
        super(message);
    }
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

// Calls our API from the browser. Throws ApiError when the API returns an error.
export async function apiFetch<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`/api/v1${path}`, {
        method,
        headers: body === undefined ? undefined : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!res.ok) {
        const { error } = (await res.json().catch(() => ({}))) as ApiErrorBody;
        throw new ApiError(
            res.status,
            error?.code ?? "INTERNAL_ERROR",
            error?.message ?? "Something went wrong. Please try again",
        );
    }

    if (res.status === 204) return undefined as T;
    const { data } = (await res.json()) as { data: T };
    return data;
}

export const getErrorMessage = (err: unknown) =>
    err instanceof ApiError ? err.message : "Could not reach the server. Please try again";
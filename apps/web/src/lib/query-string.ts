type Value = string | number | boolean | undefined;

// { q: "cable", type: undefined, page: 2 } becomes "?q=cable&page=2"
export function toQueryString(values: Record<string, Value>) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
        if (value !== undefined && value !== "" && value !== false) params.set(key, String(value));
    }
    const text = params.toString();
    return text && `?${text}`;
}

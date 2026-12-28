// Only allows paths on our own site, so a fake link cannot redirect elsewhere
export function getSafeNext(next: string | null, defaultPath = "/account") {
    if (!next) return defaultPath;
    const base = "http://internal.invalid";
    try {
        const url = new URL(next, base);
        if (!next.startsWith("/") || url.origin !== base) return defaultPath;
        const path = url.pathname + url.search;
        return path.startsWith("//") ? defaultPath : path;
    } catch {
        return defaultPath;
    }
}
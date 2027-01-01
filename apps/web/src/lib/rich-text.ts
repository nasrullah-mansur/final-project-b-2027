const escapeHtml = (text: string) =>
    text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Descriptions written before the text editor are plain text: each line becomes a paragraph
export function toRichText(text: string) {
    if (!text || /^<(p|h2|h3|ul|ol|blockquote)[\s>]/.test(text)) return text;
    return text
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line) => `<p>${escapeHtml(line)}</p>`)
        .join("");
}

// "example.com" becomes "https://example.com". Returns null when it is not a link.
export function toLinkUrl(text: string) {
    const value = text.trim();
    if (!value || /\s/.test(value)) return null;
    try {
        const url = new URL(/^(https?:\/\/|mailto:|tel:)/i.test(value) ? value : `https://${value}`);
        return url.protocol.startsWith("http") && !url.hostname.includes(".") ? null : url.href;
    } catch {
        return null;
    }
}

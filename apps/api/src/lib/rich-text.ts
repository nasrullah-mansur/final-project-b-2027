import sanitizeHtml from "sanitize-html";

// The text editor sends HTML, and the shop shows it as HTML. So only the tags that the
// editor makes are kept: a script or a style can never reach a customer's browser.
const OPTIONS: sanitizeHtml.IOptions = {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "h2", "h3", "ul", "ol", "li", "blockquote", "a"],
    allowedAttributes: { a: ["href", "target", "rel"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
        a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer nofollow" }),
    },
};

// Also drops empty lines at the end
export const cleanRichText = (html: string) =>
    sanitizeHtml(html, OPTIONS).replace(/(\s|<p>(\s|<br \/>)*<\/p>)+$/, "");

import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { env } from "./env";

type TemplateEmail = {
    to: string;
    subject: string;
    template: string; // file name inside the emails folder, without .html
    variables: Record<string, string | number>;
};

const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD },
});

const escapeHtml = (text: string) =>
    text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

async function renderTemplate(template: string, variables: TemplateEmail["variables"]) {
    const file = path.join(process.cwd(), "emails", `${template}.html`);
    const html = await readFile(file, "utf8");
    return html.replace(/{{\s*(\w+)\s*}}/g, (_match, key: string) => {
        const value = variables[key];
        if (value === undefined) throw new Error(`${template}.html: missing value for "${key}"`);
        return escapeHtml(String(value));
    });
}

async function sendTemplateEmail({ to, subject, template, variables }: TemplateEmail) {
    const html = await renderTemplate(template, variables);
    await transport.sendMail({
        from: { name: env.SHOP_NAME, address: env.GMAIL_USER },
        to,
        subject,
        html,
    });
}

// Sends in the background, so the response is not delayed. Failures are logged.
export function sendEmailInBackground(email: TemplateEmail) {
    sendTemplateEmail(email)
        .then(() => console.log(`[mail] sent: ${email.template}`))
        .catch((err) => console.error(`[mail] failed: ${email.template}`, err));
}
import { apiFetch } from "@/lib/api-client";
import type { UploadFolder, UploadSignature } from "@shop/shared";

// Sends the file straight to Cloudinary and returns the image URL
export async function uploadImage(file: File, folder: UploadFolder) {
    const { uploadUrl, fields } = await apiFetch<UploadSignature>(
        "POST",
        "/admin/uploads/signature",
        { folder },
    );

    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    form.append("file", file);

    const res = await fetch(uploadUrl, { method: "POST", body: form });
    if (!res.ok) throw new Error(`Cloudinary upload failed with status ${res.status}`);

    const { secure_url } = (await res.json()) as { secure_url: string };
    return secure_url;
}
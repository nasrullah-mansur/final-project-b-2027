import type { UploadFolder, UploadSignature } from "@shop/shared";
import { createHash } from "node:crypto";
import { env } from "./env";
import { AppError } from "./errors";

const IMAGE_BASE_URL = `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/`;

// Cloudinary's rule: sort the fields, join them with &, add the secret, then hash
export function sign(fields: Record<string, string>, secret: string) {
    const text = Object.keys(fields)
        .sort()
        .map((key) => `${key}=${fields[key]}`)
        .join("&");
    return createHash("sha1").update(text + secret).digest("hex");
}

// Lets the browser upload one image directly. The secret never leaves the server.
export function createUploadSignature(folder: UploadFolder): UploadSignature {
    const fields = {
        allowed_formats: "avif,jpg,png,webp",
        folder: `my-shop/${folder}`,
        timestamp: String(Math.floor(Date.now() / 1000)),
    };

    return {
        uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
        fields: {
            ...fields,
            api_key: env.CLOUDINARY_API_KEY,
            signature: sign(fields, env.CLOUDINARY_API_SECRET),
        },
    };
}

// Only images from our own Cloudinary account may be saved
export function checkImageUrl(url: string) {
    if (!url.startsWith(IMAGE_BASE_URL)) {
        throw new AppError("VALIDATION_ERROR", "Upload the image from this form");
    }
}
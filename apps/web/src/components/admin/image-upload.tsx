"use client";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { uploadImage } from "@/lib/upload-image";
import type { UploadFolder } from "@shop/shared";
import { ImagePlus, LoaderCircle } from "lucide-react";
import Image from "next/image";
import { useState, type ChangeEvent } from "react";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_SIZE_MB = 5;

type ImageUploadProps = {
    id: string;
    label: string;
    folder: UploadFolder;
    value: string | null;
    onChange: (url: string | null) => void;
    onUploadingChange: (isUploading: boolean) => void;
};

export function ImageUpload({
    id,
    label,
    folder,
    value,
    onChange,
    onUploadingChange,
}: ImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [message, setMessage] = useState("");

    function updateUploading(next: boolean) {
        setIsUploading(next);
        onUploadingChange(next);
    }

    async function handleFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = ""; // so the same file can be chosen again
        if (!file) return;

        setMessage("");
        if (!TYPES.includes(file.type)) return setMessage("Choose a JPG, PNG, WebP or AVIF image");
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            return setMessage(`The image must be smaller than ${MAX_SIZE_MB} MB`);
        }

        updateUploading(true);
        try {
            onChange(await uploadImage(file, folder));
        } catch (err) {
            setMessage(err instanceof ApiError ? err.message : "Upload failed. Please try again");
        } finally {
            updateUploading(false);
        }
    }

    return (
        <div className="space-y-2">
            <p className="text-sm leading-none font-medium">{label}</p>
            <div className="flex items-center gap-3">
                <label
                    htmlFor={id}
                    className="relative grid size-24 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-input bg-muted text-muted-foreground hover:border-primary hover:text-primary has-focus-visible:border-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                    <input
                        id={id}
                        type="file"
                        accept={TYPES.join(",")}
                        aria-label={value ? `Change ${label.toLowerCase()}` : `Choose ${label.toLowerCase()}`}
                        aria-describedby={message ? `${id}-error` : undefined}
                        disabled={isUploading}
                        onChange={handleFile}
                        className="sr-only"
                    />
                    {value && <Image src={value} alt="" fill sizes="96px" className="object-cover" />}
                    {isUploading ? (
                        <span className="absolute inset-0 grid place-items-center bg-background/70">
                            <LoaderCircle aria-hidden="true" className="size-6 animate-spin text-primary" />
                        </span>
                    ) : (
                        !value && <ImagePlus aria-hidden="true" className="size-6" />
                    )}
                </label>
                <div className="space-y-2">
                    <p role="status" className="text-sm text-muted-foreground">
                        {isUploading ? "Uploading..." : `JPG, PNG, WebP or AVIF, up to ${MAX_SIZE_MB} MB`}
                    </p>
                    {value && !isUploading && (
                        <Button type="button" variant="outline" size="sm" onClick={() => onChange(null)}>
                            Remove
                        </Button>
                    )}
                </div>
            </div>
            {message && (
                <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
                    {message}
                </p>
            )}
        </div>
    );
}
"use client";

import { FieldError } from "@/components/admin/form-controls";
import { ImageUpload } from "@/components/admin/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import type { ImageValue } from "./form-values";

const MAX_IMAGES = 10;

type ImageListProps = {
    images: ImageValue[];
    onChange: (images: ImageValue[]) => void;
    onUploadingChange: (isUploading: boolean) => void;
    error?: string;
};

export function ImageList({ images, onChange, onUploadingChange, error }: ImageListProps) {
    const id = useId();

    function move(from: number, to: number) {
        const next = [...images];
        next.splice(to, 0, ...next.splice(from, 1));
        onChange(next);
    }

    return (
        <div className="space-y-4">
            {images.length > 0 && (
                <ol className="space-y-2">
                    {images.map((image, index) => (
                        <li key={image.url} className="flex items-center gap-2 rounded-lg border p-2">
                            <Image
                                src={image.url}
                                alt=""
                                width={112}
                                height={112}
                                className="size-14 shrink-0 rounded-md bg-muted object-cover"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                                <Input
                                    value={image.alt}
                                    maxLength={150}
                                    placeholder="Describe the image"
                                    aria-label={`Description of image ${index + 1}`}
                                    className="h-9"
                                    onChange={(event) =>
                                        onChange(
                                            images.map((item, i) =>
                                                i === index ? { ...item, alt: event.target.value } : item,
                                            ),
                                        )
                                    }
                                />
                                {index === 0 && <p className="text-xs text-muted-foreground">Main image</p>}
                            </div>
                            <div className="flex shrink-0">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Move image ${index + 1} up`}
                                    disabled={index === 0}
                                    onClick={() => move(index, index - 1)}
                                >
                                    <ArrowUp aria-hidden="true" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Move image ${index + 1} down`}
                                    disabled={index === images.length - 1}
                                    onClick={() => move(index, index + 1)}
                                >
                                    <ArrowDown aria-hidden="true" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove image ${index + 1}`}
                                    onClick={() => onChange(images.filter((_, i) => i !== index))}
                                >
                                    <X aria-hidden="true" />
                                </Button>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
            {images.length < MAX_IMAGES && (
                <ImageUpload
                    id={id}
                    label={images.length === 0 ? "Main image" : "Add another image"}
                    folder="products"
                    value={null}
                    onChange={(url) => url && onChange([...images, { url, alt: "" }])}
                    onUploadingChange={onUploadingChange}
                />
            )}
            <FieldError message={error} />
        </div>
    );
}

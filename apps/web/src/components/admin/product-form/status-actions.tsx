"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { LoadingButton } from "@/components/loading-button";
import { Button } from "@/components/ui/button";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import type { ProductStatus } from "@shop/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function StatusActions({ productId, status }: { productId: string; status: ProductStatus }) {
    const router = useRouter();
    const [isPending, setIsPending] = useState(false);
    const [message, setMessage] = useState("");

    async function changeStatus(next: ProductStatus) {
        await apiFetch("PATCH", `/admin/products/${productId}`, { status: next });
        router.refresh();
    }

    async function handlePublish() {
        setIsPending(true);
        setMessage("");
        try {
            await changeStatus("ACTIVE");
        } catch (err) {
            setMessage(getErrorMessage(err));
        } finally {
            setIsPending(false);
        }
    }

    return (
        <div className="space-y-2">
            <div className="flex gap-2">
                {status !== "ACTIVE" && (
                    <LoadingButton className="h-10 px-4" isLoading={isPending} onClick={handlePublish}>
                        {status === "DRAFT" ? "Publish" : "Publish again"}
                    </LoadingButton>
                )}
                {status !== "ARCHIVED" && (
                    <ConfirmDialog
                        trigger={
                            <Button variant="outline" className="h-10 px-4">
                                Archive
                            </Button>
                        }
                        title="Archive this product?"
                        description="It is removed from the shop, and combos that contain it go out of stock. You can publish it again later."
                        confirmLabel="Archive"
                        onConfirm={() => changeStatus("ARCHIVED")}
                    />
                )}
            </div>
            {message && (
                <p role="alert" className="text-sm text-destructive">
                    {message}
                </p>
            )}
        </div>
    );
}

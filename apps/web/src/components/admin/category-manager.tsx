"use client";

import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import type { Category } from "@shop/shared";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CategoryManager({ categories }: { categories: Category[] }) {
    const router = useRouter();
    const [editing, setEditing] = useState<Category | null>(null);
    const [formKey, setFormKey] = useState(0); // a new key gives a fresh form
    const [message, setMessage] = useState("");

    const parents = categories.filter((category) => !category.parentId);
    // Each parent, followed by its own subcategories
    const rows = parents.flatMap((parent) => [
        parent,
        ...categories.filter((category) => category.parentId === parent.id),
    ]);

    function openForm(category: Category | null) {
        setEditing(category);
        setFormKey((key) => key + 1);
        setMessage("");
    }

    function handleSaved() {
        openForm(null);
        router.refresh();
    }

    async function handleDelete(category: Category) {
        await apiFetch("DELETE", `/admin/categories/${category.id}`);
        handleSaved();
    }

    return (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-3 max-lg:order-last">
                {message && (
                    <p role="alert" className="text-sm text-destructive">
                        {message}
                    </p>
                )}
                {rows.length === 0 ? (
                    <p className="text-muted-foreground">No categories yet. Add the first one with the form.</p>
                ) : (
                    <ul className="divide-y rounded-lg border">
                        {rows.map((category) => (
                            <li
                                key={category.id}
                                className={`flex items-center gap-2 p-3 ${category.parentId ? "pl-8" : ""}`}
                            >
                                <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
                                    {category.imageUrl ? (
                                        <Image
                                            src={category.imageUrl}
                                            alt=""
                                            width={88}
                                            height={88}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className={`truncate ${category.parentId ? "" : "font-medium"}`}>
                                        {category.name}
                                        {!category.isActive && (
                                            <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
                                                Hidden
                                            </span>
                                        )}
                                    </p>
                                    <p className="truncate text-sm text-muted-foreground">/{category.slug}</p>
                                </div>
                                <Button
                                    variant="outline"
                                    aria-label={`Edit ${category.name}`}
                                    onClick={() => openForm(category)}
                                >
                                    Edit
                                </Button>
                                <ConfirmDialog
                                    trigger={
                                        <Button variant="destructive" aria-label={`Delete ${category.name}`}>
                                            Delete
                                        </Button>
                                    }
                                    title={`Delete "${category.name}"?`}
                                    description="This cannot be undone."
                                    confirmLabel="Delete"
                                    onConfirm={() => handleDelete(category)}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <CategoryForm
                key={formKey}
                category={editing}
                parents={parents}
                onSaved={handleSaved}
                onCancel={() => openForm(null)}
            />
        </div>
    );
}
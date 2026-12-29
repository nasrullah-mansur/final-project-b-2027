"use client";

import { FormField } from "@/components/auth/form-field";
import { LoadingButton } from "@/components/loading-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema, type Category, type CategoryInput } from "@shop/shared";


import { ImageUpload } from "@/components/admin/image-upload";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

type CategoryFormProps = {
    category: Category | null; // null means a new category
    parents: Category[];
    onSaved: () => void;
    onCancel: () => void;
};

export function CategoryForm({ category, parents, onSaved, onCancel }: CategoryFormProps) {
    const [isUploading, setIsUploading] = useState(false);

    const {
        control,
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<CategoryInput>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: category?.name ?? "",
            slug: category?.slug ?? "",
            parentId: category?.parentId ?? null,
            sortOrder: category?.sortOrder ?? 0,
            isActive: category?.isActive ?? true,
            imageUrl: category?.imageUrl ?? null,
        },
    });

    const onSubmit = handleSubmit(async (values) => {
        try {
            if (category) await apiFetch("PATCH", `/admin/categories/${category.id}`, values);
            else await apiFetch("POST", "/admin/categories", values);
            onSaved();
        } catch (err) {
            setError("root", { message: getErrorMessage(err) });
        }
    });

    return (
        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-lg border p-4">
            <h2 className="text-lg font-semibold">{category ? "Edit category" : "New category"}</h2>
            <Controller
                control={control}
                name="imageUrl"
                render={({ field }) => (
                    <ImageUpload
                        id="image"
                        label="Image"
                        folder="categories"
                        value={field.value}
                        onChange={field.onChange}
                        onUploadingChange={setIsUploading}
                    />
                )}
            />
            <FormField id="name" label="Name" error={errors.name?.message} {...register("name")} />
            <FormField
                id="slug"
                label="Slug"
                placeholder="Leave empty to create from the name"
                error={errors.slug?.message}
                {...register("slug")}
            />
            <div className="space-y-2">
                <Label htmlFor="parentId">Parent category</Label>
                <select
                    id="parentId"
                    className="h-11 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                    {...register("parentId", { setValueAs: (value: string | null) => value || null })}
                >
                    <option value="">None (top level)</option>
                    {parents
                        .filter((parent) => parent.id !== category?.id)
                        .map((parent) => (
                            <option key={parent.id} value={parent.id}>
                                {parent.name}
                            </option>
                        ))}
                </select>
            </div>
            <FormField
                id="sortOrder"
                label="Order (smaller comes first)"
                type="number"
                min={0}
                error={errors.sortOrder?.message}
                {...register("sortOrder", { valueAsNumber: true })}
            />
            <Label htmlFor="isActive" className="min-h-11">
                <input
                    id="isActive"
                    type="checkbox"
                    className="size-4 accent-primary"
                    {...register("isActive")}
                />
                Show in the shop
            </Label>
            {errors.root && (
                <p role="alert" className="text-sm text-destructive">
                    {errors.root.message}
                </p>
            )}
            <div className="flex gap-2">
                <LoadingButton
                    type="submit"
                    className="h-11 flex-1"
                    isLoading={isSubmitting}
                    disabled={isUploading}
                >
                    Save
                </LoadingButton>
                {category && (
                    <Button type="button" variant="outline" className="h-11" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
            </div>
        </form>
    );
}
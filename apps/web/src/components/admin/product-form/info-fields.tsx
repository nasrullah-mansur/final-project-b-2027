"use client";

import { CheckboxField, FormSection, SelectField, TextareaField } from "@/components/admin/form-controls";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { FormField } from "@/components/auth/form-field";
import type { Option } from "@/lib/category-options";
import { useId } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { ComboPicker } from "./combo-picker";
import type { InfoValues } from "./form-values";
import { ImageList } from "./image-list";

// The fields that every product has. Used by the "new" and the "edit" form.
// Next.js keeps the previous page hidden in the DOM, so ids come from useId to stay unique.

export function BasicFields({
    categories,
    isSlugFixed = false,
}: {
    categories: Option[];
    isSlugFixed?: boolean;
}) {
    const id = useId();
    const { control, register, formState } = useFormContext<InfoValues>();
    const { errors } = formState;

    return (
        <FormSection title="Basic information">
            <FormField id={`${id}-name`} label="Name" error={errors.name?.message} {...register("name")} />
            <div className="space-y-2">
                <FormField
                    id={`${id}-slug`}
                    label="Link name (slug)"
                    placeholder="Leave empty to create from the name"
                    readOnly={isSlugFixed}
                    error={errors.slug?.message}
                    {...register("slug")}
                />
                <p className="text-sm text-muted-foreground">
                    {isSlugFixed
                        ? "This cannot change after publishing, so old links keep working."
                        : "English letters, numbers and hyphens. It cannot change after publishing."}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                    id={`${id}-categoryId`}
                    label="Category"
                    emptyLabel="Choose a category"
                    options={categories}
                    error={errors.categoryId?.message}
                    {...register("categoryId")}
                />
                <FormField
                    id={`${id}-brand`}
                    label="Brand (optional)"
                    error={errors.brand?.message}
                    {...register("brand")}
                />
            </div>
            <Controller
                control={control}
                name="description"
                render={({ field }) => (
                    <RichTextEditor
                        label="Description"
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.description?.message}
                    />
                )}
            />
            <CheckboxField id={`${id}-isFeatured`} label="Show as a featured product" {...register("isFeatured")} />
        </FormSection>
    );
}

export function ImageFields({ onUploadingChange }: { onUploadingChange: (value: boolean) => void }) {
    const { control, formState } = useFormContext<InfoValues>();
    return (
        <FormSection title="Images" description="Up to 10. The first one is shown in lists.">
            <Controller
                control={control}
                name="images"
                render={({ field }) => (
                    <ImageList
                        images={field.value}
                        onChange={field.onChange}
                        onUploadingChange={onUploadingChange}
                        error={formState.errors.images?.root?.message}
                    />
                )}
            />
        </FormSection>
    );
}

export function ComboFields() {
    const { control, formState } = useFormContext<InfoValues>();
    const errors = formState.errors.comboItems;
    return (
        <FormSection
            title="Products in this combo"
            description="The stock of a combo is calculated from these products."
        >
            <Controller
                control={control}
                name="comboItems"
                render={({ field }) => (
                    <ComboPicker
                        items={field.value}
                        onChange={field.onChange}
                        error={errors?.root?.message}
                        quantityErrors={field.value.map((_, index) => errors?.[index]?.quantity?.message)}
                    />
                )}
            />
        </FormSection>
    );
}

export function SeoFields() {
    const id = useId();
    const { register, formState } = useFormContext<InfoValues>();
    const { errors } = formState;
    return (
        <FormSection title="Search engines (optional)" description="Empty fields use the name and description.">
            <FormField
                id={`${id}-seoTitle`}
                label="SEO title"
                maxLength={70}
                error={errors.seoTitle?.message}
                {...register("seoTitle")}
            />
            <TextareaField
                id={`${id}-seoDescription`}
                label="SEO description"
                rows={3}
                maxLength={160}
                error={errors.seoDescription?.message}
                {...register("seoDescription")}
            />
        </FormSection>
    );
}

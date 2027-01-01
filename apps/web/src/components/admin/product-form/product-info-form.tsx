"use client";

import { FieldError } from "@/components/admin/form-controls";
import { LoadingButton } from "@/components/loading-button";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import type { Option } from "@/lib/category-options";
import { updateProductSchema, type ProductDetail } from "@shop/shared";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { bodyResolver, toInfoBody, toInfoValues, type InfoValues } from "./form-values";
import { BasicFields, ComboFields, ImageFields, SeoFields } from "./info-fields";

type ProductInfoFormProps = { product: ProductDetail; categories: Option[] };

export function ProductInfoForm({ product, categories }: ProductInfoFormProps) {
    const router = useRouter();
    const [isUploading, setIsUploading] = useState(false);
    const { id, type, status } = product;

    const resolver = useMemo(
        () => bodyResolver<InfoValues>(updateProductSchema, (values) => toInfoBody(values, type)),
        [type],
    );
    const form = useForm<InfoValues>({ resolver, defaultValues: toInfoValues(product) });
    const { handleSubmit, setError, reset, formState } = form;
    const { errors, isSubmitting, isDirty } = formState;
    const [isSaved, setIsSaved] = useState(false);

    const onSubmit = handleSubmit(async (values) => {
        try {
            const saved = await apiFetch<ProductDetail>(
                "PATCH",
                `/admin/products/${id}`,
                toInfoBody(values, type),
            );
            reset(toInfoValues(saved));
            setIsSaved(true);
            router.refresh();
        } catch (err) {
            setError("root", { message: getErrorMessage(err) });
        }
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={onSubmit} noValidate className="space-y-6">
                <BasicFields categories={categories} isSlugFixed={status !== "DRAFT"} />
                <ImageFields onUploadingChange={setIsUploading} />
                {type === "COMBO" && <ComboFields />}
                <SeoFields />
                <FieldError message={errors.root?.message} />
                <div className="flex items-center gap-3">
                    <LoadingButton
                        type="submit"
                        className="h-11 px-6"
                        isLoading={isSubmitting}
                        disabled={isUploading || !isDirty}
                    >
                        Save changes
                    </LoadingButton>
                    <p role="status" className="text-sm text-muted-foreground">
                        {isDirty ? "You have unsaved changes" : isSaved ? "Saved" : ""}
                    </p>
                </div>
            </form>
        </FormProvider>
    );
}

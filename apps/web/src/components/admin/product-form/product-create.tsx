"use client";

import { FieldError, FormSection } from "@/components/admin/form-controls";
import { LoadingButton } from "@/components/loading-button";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import type { Option } from "@/lib/category-options";
import { createProductSchema, type ProductDetail, type ProductType } from "@shop/shared";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { bodyResolver, EMPTY_PRODUCT, toCreateBody, type CreateValues } from "./form-values";
import { BasicFields, ComboFields, ImageFields, SeoFields } from "./info-fields";
import { VariantBuilder } from "./variant-builder";
import { VariantFields } from "./variant-fields";

const TYPES: { value: ProductType; label: string; description: string }[] = [
    { value: "SIMPLE", label: "Simple product", description: "One price and one stock" },
    { value: "VARIABLE", label: "Variable product", description: "Different sizes, colors or models" },
    { value: "COMBO", label: "Combo package", description: "Several products sold together" },
];

export function ProductCreate({ categories }: { categories: Option[] }) {
    const router = useRouter();
    const [type, setType] = useState<ProductType>("SIMPLE");
    const [isUploading, setIsUploading] = useState(false);

    const resolver = useMemo(
        () => bodyResolver<CreateValues>(createProductSchema, (values) => toCreateBody(values, type)),
        [type],
    );
    const form = useForm<CreateValues>({ resolver, defaultValues: EMPTY_PRODUCT });
    const { register, handleSubmit, setError, clearErrors, reset, formState } = form;
    const { errors, isSubmitting } = formState;

    const onSubmit = handleSubmit(async (values) => {
        try {
            const product = await apiFetch<ProductDetail>(
                "POST",
                "/admin/products",
                toCreateBody(values, type),
            );
            // Next.js keeps this page in memory, so empty it for the next product
            reset(EMPTY_PRODUCT);
            setType("SIMPLE");
            router.push(`/admin/products/${product.id}`);
        } catch (err) {
            setError("root", { message: getErrorMessage(err) });
        }
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={onSubmit} noValidate className="max-w-3xl space-y-6">
                <fieldset className="space-y-3">
                    <legend className="text-sm font-medium">Product type (cannot change later)</legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                        {TYPES.map(({ value, label, description }) => (
                            <label
                                key={value}
                                className="cursor-pointer rounded-lg border p-3 hover:border-primary has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                            >
                                <input
                                    type="radio"
                                    name="product-type"
                                    value={value}
                                    checked={type === value}
                                    onChange={() => {
                                        setType(value);
                                        clearErrors();
                                    }}
                                    className="sr-only"
                                />
                                <span className="block text-sm font-medium">{label}</span>
                                <span className="block text-sm text-muted-foreground">{description}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <BasicFields categories={categories} />
                <ImageFields onUploadingChange={setIsUploading} />
                {type === "COMBO" && <ComboFields />}
                {type === "VARIABLE" ? (
                    <VariantBuilder />
                ) : (
                    <FormSection title={type === "COMBO" ? "Combo price" : "Price and stock"}>
                        <VariantFields
                            register={(name) => register(`variant.${name}`)}
                            errors={errors.variant}
                            hide={type === "COMBO" ? ["stock", "lowStockAt"] : []}
                        />
                    </FormSection>
                )}
                <SeoFields />
                <FieldError message={errors.root?.message} />
                <div className="flex flex-wrap items-center gap-3">
                    <LoadingButton
                        type="submit"
                        className="h-11 px-6"
                        isLoading={isSubmitting}
                        disabled={isUploading}
                    >
                        Save as draft
                    </LoadingButton>
                    <p className="text-sm text-muted-foreground">You can publish it on the next page.</p>
                </div>
            </form>
        </FormProvider>
    );
}

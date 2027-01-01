"use client";

import { CheckboxField, FieldError, FormSection } from "@/components/admin/form-controls";
import { StockDialog } from "@/components/admin/stock-dialog";
import { FormField } from "@/components/auth/form-field";
import { LoadingButton } from "@/components/loading-button";
import { Button } from "@/components/ui/button";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import { toNumber } from "@/lib/money";
import {
    createVariantSchema,
    updateVariantSchema,
    type ProductDetail,
    type ProductType,
    type ProductVariant,
} from "@shop/shared";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
    bodyResolver,
    EMPTY_VARIANT,
    toPricingBody,
    toVariantBody,
    toVariantValues,
    type VariantValues,
} from "./form-values";
import { VariantFields } from "./variant-fields";

type EditValues = VariantValues & { isActive: boolean };

function VariantEditForm({ variant, type }: { variant: ProductVariant; type: ProductType }) {
    const router = useRouter();
    const isCombo = type === "COMBO";

    const { toBody, resolver } = useMemo(() => {
        const toBody = ({ isActive, ...values }: EditValues) => ({
            ...toPricingBody(values),
            ...(!isCombo && { lowStockAt: toNumber(values.lowStockAt) }),
            ...(type === "VARIABLE" && { isActive }),
        });
        return { toBody, resolver: bodyResolver<EditValues>(updateVariantSchema, toBody) };
    }, [isCombo, type]);

    const { register, handleSubmit, setError, reset, formState } = useForm<EditValues>({
        resolver,
        defaultValues: { ...toVariantValues(variant), isActive: variant.isActive },
    });
    const { errors, isSubmitting, isDirty } = formState;
    const [isSaved, setIsSaved] = useState(false);

    const onSubmit = handleSubmit(async (values) => {
        try {
            await apiFetch("PATCH", `/admin/variants/${variant.id}`, toBody(values));
            reset({ ...values, sku: values.sku.trim().toUpperCase() });
            setIsSaved(true);
            router.refresh();
        } catch (err) {
            setError("root", { message: getErrorMessage(err) });
        }
    });

    return (
        <form onSubmit={onSubmit} noValidate className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{type === "VARIABLE" ? variant.title : "Stock"}</h3>
                <div className="flex items-center gap-2 text-sm">
                    <span className={variant.stock === 0 ? "text-destructive" : "text-muted-foreground"}>
                        {variant.stock} in stock
                    </span>
                    {!isCombo && (
                        <StockDialog
                            variantId={variant.id}
                            name={variant.sku}
                            stock={variant.stock}
                            onSaved={() => router.refresh()}
                        />
                    )}
                </div>
            </div>
            <VariantFields
                register={register}
                errors={errors}
                hide={isCombo ? ["stock", "lowStockAt"] : ["stock"]}
            />
            {type === "VARIABLE" && (
                <CheckboxField id={`${variant.id}-isActive`} label="For sale" {...register("isActive")} />
            )}
            <FieldError message={errors.root?.message} />
            <div className="flex items-center gap-3">
                <LoadingButton
                    type="submit"
                    variant="outline"
                    className="h-10 px-4"
                    isLoading={isSubmitting}
                    disabled={!isDirty}
                >
                    {type === "VARIABLE" ? "Save variant" : "Save price"}
                </LoadingButton>
                <p role="status" className="text-sm text-muted-foreground">
                    {!isDirty && isSaved ? "Saved" : ""}
                </p>
            </div>
        </form>
    );
}

type NewValues = VariantValues & { values: string[] };

function VariantAddForm({
    productId,
    optionNames,
    onClose,
}: {
    productId: string;
    optionNames: string[];
    onClose: () => void;
}) {
    const router = useRouter();
    const id = useId();
    const [toBody] = useState(() => ({ values, ...variant }: NewValues) => ({
        ...toVariantBody(variant),
        options: Object.fromEntries(optionNames.map((name, index) => [name, values[index]])),
    }));
    const [resolver] = useState(() => bodyResolver<NewValues>(createVariantSchema, toBody));
    const { register, handleSubmit, setError, formState } = useForm<NewValues>({
        resolver,
        defaultValues: { ...EMPTY_VARIANT, values: optionNames.map(() => "") },
    });
    const { isSubmitting } = formState;
    // The schema puts option errors under "options", by option name
    const errors = formState.errors as typeof formState.errors & {
        options?: Record<string, { message?: string }>;
    };

    const onSubmit = handleSubmit(async (values) => {
        try {
            await apiFetch("POST", `/admin/products/${productId}/variants`, toBody(values));
            onClose();
            router.refresh();
        } catch (err) {
            setError("root", { message: getErrorMessage(err) });
        }
    });

    return (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
            <h3 className="font-medium">New variant</h3>
            <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3">
                {optionNames.map((name, index) => (
                    <FormField
                        key={name}
                        id={`${id}-${index}`}
                        label={name}
                        maxLength={50}
                        error={errors.options?.[name]?.message}
                        {...register(`values.${index}`)}
                    />
                ))}
            </div>
            <VariantFields register={register} errors={errors} />
            <FieldError message={errors.root?.message} />
            <div className="flex gap-2">
                <LoadingButton type="submit" className="h-10 px-4" isLoading={isSubmitting}>
                    Add variant
                </LoadingButton>
                <Button type="button" variant="outline" className="h-10 px-4" onClick={onClose}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}

export function VariantEditor({ product }: { product: ProductDetail }) {
    const [isAdding, setIsAdding] = useState(false);
    const { id, type, variants } = product;

    const title = { SIMPLE: "Price and stock", VARIABLE: "Variants", COMBO: "Combo price" }[type];
    return (
        <FormSection
            title={title}
            description={type === "COMBO" ? "Stock comes from the products in the combo." : undefined}
        >
            <ul className={type === "VARIABLE" ? "space-y-3" : undefined}>
                {variants.map((variant) => (
                    <li key={variant.id} className={type === "VARIABLE" ? "rounded-lg border p-3" : undefined}>
                        <VariantEditForm variant={variant} type={type} />
                    </li>
                ))}
                {isAdding && (
                    <li className="rounded-lg border border-primary p-3">
                        <VariantAddForm
                            productId={id}
                            optionNames={Object.keys(variants[0].options)}
                            onClose={() => setIsAdding(false)}
                        />
                    </li>
                )}
            </ul>
            {type === "VARIABLE" && !isAdding && (
                <Button type="button" variant="outline" className="h-10" onClick={() => setIsAdding(true)}>
                    <Plus aria-hidden="true" />
                    Add variant
                </Button>
            )}
        </FormSection>
    );
}

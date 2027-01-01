import { FormField } from "@/components/auth/form-field";
import { useId } from "react";
import type { FieldErrors, UseFormRegisterReturn } from "react-hook-form";
import type { VariantValues } from "./form-values";

type VariantFieldsProps = {
    register: (name: keyof VariantValues) => UseFormRegisterReturn;
    errors?: FieldErrors<VariantValues>;
    hide?: (keyof VariantValues)[];
};

export function VariantFields({ register, errors, hide = [] }: VariantFieldsProps) {
    const id = useId();
    const fields = [
        { name: "sku", label: "SKU", type: "text" },
        { name: "price", label: "Price (৳)", type: "number", step: "0.01" },
        { name: "compareAtPrice", label: "Old price (৳)", type: "number", step: "0.01" },
        { name: "stock", label: "Opening stock", type: "number", step: "1" },
        { name: "lowStockAt", label: "Low stock at", type: "number", step: "1" },
    ] as const;

    return (
        <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3">
            {fields
                .filter((field) => !hide.includes(field.name))
                .map(({ name, label, ...input }) => (
                    <FormField
                        key={name}
                        id={`${id}-${name}`}
                        label={label}
                        min={input.type === "number" ? 0 : undefined}
                        placeholder={name === "compareAtPrice" ? "Optional" : undefined}
                        error={errors?.[name]?.message}
                        {...input}
                        {...register(name)}
                    />
                ))}
        </div>
    );
}

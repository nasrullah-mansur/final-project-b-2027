"use client";

import { FieldError, FormSection } from "@/components/admin/form-controls";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { EMPTY_VARIANT, type CreateValues, type VariantRow } from "./form-values";
import { VariantFields } from "./variant-fields";

const MAX_OPTIONS = 3;
const MAX_VARIANTS = 100;

type OptionRow = CreateValues["optionRows"][number];
type Options = Record<string, string>;

// "Red, Blue, red" gives Red and Blue
const splitValues = (text: string) =>
    text
        .split(",")
        .map((value) => value.trim())
        .filter(
            (value, index, all) =>
                value && all.findIndex((other) => other.toLowerCase() === value.toLowerCase()) === index,
        );

// Color: Red, Blue and Size: M, L make four: Red M, Red L, Blue M, Blue L
function combine(rows: OptionRow[]): Options[] {
    return rows.reduce<Options[]>(
        (all, { name, values }) =>
            all.flatMap((options) => splitValues(values).map((value) => ({ ...options, [name.trim()]: value }))),
        [{}],
    );
}

const getKey = (options: Options) => JSON.stringify(Object.entries(options).sort()).toLowerCase();

const toSkuPart = (text: string) =>
    text
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

export function VariantBuilder() {
    const id = useId();
    const { control, register, getValues, formState } = useFormContext<CreateValues>();
    const optionRows = useFieldArray({ control, name: "optionRows" });
    const variants = useFieldArray({ control, name: "variants" });
    const [message, setMessage] = useState("");
    const errors = formState.errors.variants;

    function createVariants() {
        const { name, optionRows: rows, variants: current } = getValues();
        const names = rows.map((row) => row.name.trim().toLowerCase());
        if (rows.some((row) => !row.name.trim() || splitValues(row.values).length === 0)) {
            return setMessage("Fill in the name and the values of each option");
        }
        if (new Set(names).size !== names.length) return setMessage("Each option needs its own name");
        const all = combine(rows);
        if (all.length > MAX_VARIANTS) return setMessage(`Use at most ${MAX_VARIANTS} variants`);
        setMessage("");

        // Rows that already exist keep what was typed. New rows copy the numbers of the first row.
        const byKey = new Map(current.map((row) => [getKey(row.options), row]));
        const base = current[0] ?? EMPTY_VARIANT;
        variants.replace(
            all.map(
                (options): VariantRow =>
                    byKey.get(getKey(options)) ?? {
                        ...base,
                        options,
                        sku: [name, ...Object.values(options)].map(toSkuPart).filter(Boolean).join("-").slice(0, 50),
                    },
            ),
        );
    }

    return (
        <FormSection
            title="Variants"
            description="Write the options, then create the variants. Each one has its own price and stock."
        >
            <div className="space-y-3">
                {optionRows.fields.map((field, index) => (
                    <div key={field.id} className="flex items-end gap-2">
                        <div className="grid min-w-0 flex-1 grid-cols-[2fr_3fr] gap-2">
                            <FormField
                                id={`${id}-name-${index}`}
                                label={`Option ${index + 1}`}
                                placeholder="Color"
                                maxLength={30}
                                {...register(`optionRows.${index}.name`)}
                            />
                            <FormField
                                id={`${id}-values-${index}`}
                                label="Values, with commas"
                                placeholder="Red, Blue"
                                {...register(`optionRows.${index}.values`)}
                            />
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            className="size-11"
                            aria-label={`Remove option ${index + 1}`}
                            disabled={optionRows.fields.length === 1}
                            onClick={() => optionRows.remove(index)}
                        >
                            <X aria-hidden="true" />
                        </Button>
                    </div>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
                {optionRows.fields.length < MAX_OPTIONS && (
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10"
                        onClick={() => optionRows.append({ name: "", values: "" })}
                    >
                        <Plus aria-hidden="true" />
                        Add option
                    </Button>
                )}
                <Button type="button" variant="secondary" className="h-10 px-4" onClick={createVariants}>
                    {variants.fields.length > 0 ? "Update variants" : "Create variants"}
                </Button>
            </div>
            <FieldError message={message || errors?.root?.message} />
            {variants.fields.length > 0 && (
                <ul className="space-y-3">
                    {variants.fields.map((field, index) => {
                        const title = Object.values(field.options).join(" / ");
                        return (
                            <li key={field.id} className="space-y-3 rounded-lg border p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="min-w-0 truncate font-medium">{title}</h3>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Remove ${title}`}
                                        onClick={() => variants.remove(index)}
                                    >
                                        <X aria-hidden="true" />
                                    </Button>
                                </div>
                                <VariantFields
                                    register={(name) => register(`variants.${index}.${name}`)}
                                    errors={errors?.[index]}
                                />
                            </li>
                        );
                    })}
                </ul>
            )}
        </FormSection>
    );
}

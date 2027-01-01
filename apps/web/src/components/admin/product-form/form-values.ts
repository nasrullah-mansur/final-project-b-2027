import { toNumber, toPoisha, toTaka } from "@/lib/money";
import { toRichText } from "@/lib/rich-text";
import type { ProductDetail, ProductType, ProductVariant } from "@shop/shared";
import { get, set, type FieldErrors, type FieldValues, type Resolver } from "react-hook-form";
import type { z } from "zod";

// What the inputs hold: numbers stay text, and prices are in taka.
// The to...Body functions turn them into what the API expects.

export type ImageValue = { url: string; alt: string };

export type ComboRow = {
    variantId: string;
    quantity: string;
    // Only for showing, not sent to the API
    name: string;
    sku: string;
    price: number;
    stock: number;
};

export type InfoValues = {
    name: string;
    slug: string;
    description: string;
    brand: string;
    categoryId: string;
    isFeatured: boolean;
    seoTitle: string;
    seoDescription: string;
    images: ImageValue[];
    comboItems: ComboRow[];
};

export type VariantValues = {
    sku: string;
    price: string;
    compareAtPrice: string;
    stock: string;
    lowStockAt: string;
};

export type VariantRow = VariantValues & { options: Record<string, string> };

export type CreateValues = InfoValues & {
    variant: VariantValues;
    optionRows: { name: string; values: string }[]; // "Color" and "Red, Blue"
    variants: VariantRow[];
};

export const EMPTY_VARIANT: VariantValues = {
    sku: "",
    price: "",
    compareAtPrice: "",
    stock: "0",
    lowStockAt: "5",
};

const EMPTY_INFO: InfoValues = {
    name: "",
    slug: "",
    description: "",
    brand: "",
    categoryId: "",
    isFeatured: false,
    seoTitle: "",
    seoDescription: "",
    images: [],
    comboItems: [],
};

export const EMPTY_PRODUCT: CreateValues = {
    ...EMPTY_INFO,
    variant: EMPTY_VARIANT,
    optionRows: [{ name: "", values: "" }],
    variants: [],
};

export const getComboRowName = (productName: string, variantTitle: string) =>
    variantTitle === "Default" ? productName : `${productName} (${variantTitle})`;

export const toInfoValues = (product: ProductDetail): InfoValues => ({
    name: product.name,
    slug: product.slug,
    description: toRichText(product.description),
    brand: product.brand ?? "",
    categoryId: product.categoryId,
    isFeatured: product.isFeatured,
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    images: product.images.map(({ url, alt }) => ({ url, alt })),
    comboItems: product.comboItems.map(({ quantity, variant }) => ({
        variantId: variant.id,
        quantity: String(quantity),
        name: getComboRowName(variant.product.name, variant.title),
        sku: variant.sku,
        price: variant.price,
        stock: variant.stock,
    })),
});

export const toVariantValues = (variant: ProductVariant): VariantValues => ({
    sku: variant.sku,
    price: toTaka(variant.price),
    compareAtPrice: variant.compareAtPrice === null ? "" : toTaka(variant.compareAtPrice),
    stock: String(variant.stock),
    lowStockAt: String(variant.lowStockAt),
});

export const toPricingBody = ({ sku, price, compareAtPrice }: VariantValues) => ({
    sku,
    price: toPoisha(price),
    compareAtPrice: compareAtPrice.trim() ? toPoisha(compareAtPrice) : null,
});

export const toVariantBody = (values: VariantValues) => ({
    ...toPricingBody(values),
    stock: toNumber(values.stock),
    lowStockAt: toNumber(values.lowStockAt),
});

export const toInfoBody = (values: InfoValues, type: ProductType) => ({
    name: values.name,
    slug: values.slug,
    description: values.description,
    brand: values.brand.trim() || null,
    categoryId: values.categoryId,
    isFeatured: values.isFeatured,
    seoTitle: values.seoTitle.trim() || null,
    seoDescription: values.seoDescription.trim() || null,
    images: values.images,
    ...(type === "COMBO" && {
        comboItems: values.comboItems.map(({ variantId, quantity }) => ({
            variantId,
            quantity: toNumber(quantity),
        })),
    }),
});

export function toCreateBody(values: CreateValues, type: ProductType) {
    const info = toInfoBody(values, type);
    switch (type) {
        case "SIMPLE":
            return { ...info, type, variant: toVariantBody(values.variant) };
        case "VARIABLE":
            return {
                ...info,
                type,
                variants: values.variants.map((row) => ({ ...toVariantBody(row), options: row.options })),
            };
        case "COMBO":
            return { ...info, type, variant: toPricingBody(values.variant) };
    }
}

// Checks the API body with the shared schema, and puts each error on the field with the same path
export function bodyResolver<T extends FieldValues>(
    schema: z.ZodType,
    toBody: (values: T) => unknown,
): Resolver<T> {
    return (values) => {
        const result = schema.safeParse(toBody(values));
        if (result.success) return { values, errors: {} };

        const errors: FieldErrors<T> = {};
        for (const { path, message } of result.error.issues) {
            // An error about a whole list goes to "root", next to the errors of its rows
            const isList = Array.isArray(path.reduce<unknown>((v, key) => (v as never)?.[key], values));
            const name = [...path, ...(isList ? ["root"] : [])].join(".");
            if (!get(errors, name)) set(errors, name, { type: "schema", message }); // show the first error
        }
        return { values: {}, errors };
    };
}

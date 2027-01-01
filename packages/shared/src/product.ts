import { z } from "zod";

export const PRODUCT_TYPES = ["SIMPLE", "VARIABLE", "COMBO"] as const;
export const PRODUCT_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

// Money is always in poisha: 1250 taka = 125000
const priceSchema = z
    .number("Enter a price")
    .int()
    .min(1, "Enter a price")
    .max(100_000_000, "Price is too high");
const stockSchema = z.number("Enter a number").int().min(0).max(1_000_000);

const imageSchema = z.object({
    url: z.url(),
    // Empty means: use the product name
    alt: z.string().trim().max(150, "Alt text is too long").default(""),
});

// For example { "Size": "XL", "Color": "Red" }
const optionsSchema = z
    .record(z.string().trim().min(1).max(30), z.string().trim().min(1, "Enter a value").max(50))
    .refine((options) => Object.keys(options).length > 0, "Add at least one option")
    .refine((options) => Object.keys(options).length <= 3, "Use at most 3 options");

const comboItemSchema = z.object({
    variantId: z.uuid(),
    quantity: z.number("Enter a number").int().min(1).max(100),
});

const comboItemsSchema = z
    .array(comboItemSchema)
    .max(20, "A combo can have at most 20 products")
    .refine(
        (items) => new Set(items.map((item) => item.variantId)).size === items.length,
        "The same product is added twice",
    )
    .refine(
        (items) => items.reduce((total, item) => total + item.quantity, 0) >= 2,
        "A combo needs at least 2 items",
    );

// ---- Variants ----

const skuSchema = z
    .string()
    .trim()
    .toUpperCase()
    .min(1, "Enter a SKU")
    .max(50, "SKU is too long")
    .regex(/^[A-Z0-9_-]+$/, "Use only letters, numbers, - and _");

const pricingFields = {
    sku: skuSchema,
    price: priceSchema,
    compareAtPrice: priceSchema.nullable().default(null),
};

const stockFields = {
    stock: stockSchema.default(0),
    lowStockAt: stockSchema.default(5),
};

const comparePriceRule = {
    path: ["compareAtPrice"],
    message: "The old price must be higher than the price",
};
const hasValidComparePrice = (v: { price: number; compareAtPrice: number | null }) =>
    v.compareAtPrice === null || v.compareAtPrice > v.price;

const simpleVariantSchema = z
    .object({ ...pricingFields, ...stockFields })
    .refine(hasValidComparePrice, comparePriceRule);

// A combo has no stock of its own. It depends on the products inside it.
const comboVariantSchema = z.object(pricingFields).refine(hasValidComparePrice, comparePriceRule);

export const createVariantSchema = z
    .object({ ...pricingFields, ...stockFields, options: optionsSchema })
    .refine(hasValidComparePrice, comparePriceRule);

// Stock is not here on purpose: it changes only through the stock endpoint, with a reason
export const updateVariantSchema = z
    .object({
        sku: skuSchema,
        price: priceSchema,
        compareAtPrice: priceSchema.nullable(),
        lowStockAt: stockSchema,
        isActive: z.boolean(),
        options: optionsSchema,
    })
    .partial();

// ---- Products ----

const productFields = z.object({
    name: z.string().trim().min(2, "Name is too short").max(150, "Name is too long"),
    // Empty means: create it from the name
    slug: z
        .string()
        .trim()
        .max(170, "Slug is too long")
        .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use only a-z, 0-9 and hyphens"),
    // HTML from the text editor. The API removes unsafe tags before saving.
    description: z.string().trim().max(20_000, "Description is too long"),
    brand: z.string().trim().max(60, "Brand is too long").nullable(),
    categoryId: z.uuid("Choose a category"),
    isFeatured: z.boolean(),
    seoTitle: z.string().trim().max(70, "SEO title is too long").nullable(),
    seoDescription: z.string().trim().max(160, "SEO description is too long").nullable(),
    images: z.array(imageSchema).max(10, "Use at most 10 images"),
});

const newProductFields = productFields.extend({
    slug: productFields.shape.slug.default(""),
    description: productFields.shape.description.default(""),
    brand: productFields.shape.brand.default(null),
    isFeatured: productFields.shape.isFeatured.default(false),
    seoTitle: productFields.shape.seoTitle.default(null),
    seoDescription: productFields.shape.seoDescription.default(null),
    images: productFields.shape.images.default([]),
});

// A new product is always a draft. It is published with an update.
export const createProductSchema = z.discriminatedUnion("type", [
    newProductFields.extend({ type: z.literal("SIMPLE"), variant: simpleVariantSchema }),
    newProductFields.extend({
        type: z.literal("VARIABLE"),
        variants: z.array(createVariantSchema).min(1, "Add at least one variant").max(100),
    }),
    newProductFields.extend({
        type: z.literal("COMBO"),
        variant: comboVariantSchema,
        comboItems: comboItemsSchema,
    }),
]);

// The type cannot change after creation
export const updateProductSchema = productFields
    .extend({ status: z.enum(PRODUCT_STATUSES), comboItems: comboItemsSchema })
    .partial();

// ---- Lists and stock ----

const pageFields = {
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const productListSchema = z.object({
    ...pageFields,
    q: z.string().trim().max(100).optional(),
    type: z.enum(PRODUCT_TYPES).optional(),
    status: z.enum(PRODUCT_STATUSES).optional(),
    categoryId: z.uuid().optional(),
});

export const inventoryListSchema = z.object({
    ...pageFields,
    q: z.string().trim().max(100).optional(),
    lowStock: z.stringbool().default(false),
});

export const stockHistorySchema = z.object(pageFields);

// change: +10 adds stock, -3 removes stock
export const adjustStockSchema = z.object({
    change: z
        .number("Enter a number")
        .int()
        .min(-1_000_000)
        .max(1_000_000)
        .refine((change) => change !== 0, "The change cannot be 0"),
    reason: z.string().trim().min(3, "Write a reason").max(200, "Reason is too long"),
});

// z.input is what a form sends, z.infer is the result after defaults are filled in
export type CreateProductBody = z.input<typeof createProductSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type ComboItemInput = z.infer<typeof comboItemSchema>;
export type ProductListQuery = z.infer<typeof productListSchema>;
export type InventoryListQuery = z.infer<typeof inventoryListSchema>;
export type StockHistoryQuery = z.infer<typeof stockHistorySchema>;
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;

export type PageMeta = { page: number; limit: number; total: number };

// ---- What the admin API sends back ----

export type ProductVariant = {
    id: string;
    sku: string;
    title: string;
    options: Record<string, string>;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    lowStockAt: number;
    isActive: boolean;
};

export type ProductDetail = {
    id: string;
    type: ProductType;
    name: string;
    slug: string;
    description: string;
    brand: string | null;
    categoryId: string;
    status: ProductStatus;
    isFeatured: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    images: { id: string; url: string; alt: string }[];
    variants: ProductVariant[];
    comboItems: {
        quantity: number;
        variant: Pick<ProductVariant, "id" | "sku" | "title" | "price" | "stock" | "isActive"> & {
            product: { id: string; name: string; status: ProductStatus };
        };
    }[];
};

export type ProductListItem = {
    id: string;
    type: ProductType;
    name: string;
    slug: string;
    brand: string | null;
    status: ProductStatus;
    isFeatured: boolean;
    category: { id: string; name: string };
    imageUrl: string | null;
    minPrice: number;
    maxPrice: number;
    stock: number;
    variantCount: number;
};

export type InventoryItem = Pick<
    ProductVariant,
    "id" | "sku" | "title" | "price" | "stock" | "lowStockAt" | "isActive"
> & { product: { id: string; name: string; type: ProductType; status: ProductStatus } };

export type StockMovement = { id: string; change: number; reason: string; createdAt: string };

import type {
    ComboItemInput,
    CreateProductInput,
    CreateVariantInput,
    PageMeta,
    ProductListQuery,
    ProductStatus,
    UpdateProductInput,
    UpdateVariantInput,
} from "@shop/shared";
import type { Prisma } from "../../../generated/prisma/client";
import { writeAudit } from "../../lib/audit";
import { checkImageUrl } from "../../lib/cloudinary";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { cleanRichText } from "../../lib/rich-text";
import { slugify } from "../../lib/slug";
import { getComboStock } from "./combo-stock";

type Options = Record<string, string>;

// A published product never goes back to draft, so its slug stays fixed
const NEXT_STATUSES: Record<ProductStatus, readonly ProductStatus[]> = {
    DRAFT: ["ACTIVE", "ARCHIVED"],
    ACTIVE: ["ARCHIVED"],
    ARCHIVED: ["ACTIVE"],
};

const detailInclude = {
    category: { select: { id: true, name: true } },
    images: { orderBy: { sortOrder: "asc" }, select: { id: true, url: true, alt: true } },
    variants: { orderBy: [{ price: "asc" }, { sku: "asc" }], omit: { productId: true } },
    comboItems: {
        orderBy: { sortOrder: "asc" },
        select: {
            quantity: true,
            variant: {
                select: {
                    id: true,
                    sku: true,
                    title: true,
                    price: true,
                    stock: true,
                    isActive: true,
                    product: { select: { id: true, name: true, status: true } },
                },
            },
        },
    },
} satisfies Prisma.ProductInclude;

type ProductDetail = Prisma.ProductGetPayload<{ include: typeof detailInclude }>;

// A combo shows its calculated stock in the same place as other products
function withStock(product: ProductDetail) {
    if (product.type !== "COMBO") return product;
    const stock = getComboStock(product.comboItems);
    return { ...product, variants: product.variants.map((variant) => ({ ...variant, stock })) };
}

// ---- Checks ----

async function checkCategory(categoryId: string) {
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) throw new AppError("VALIDATION_ERROR", "Category not found");
}

async function checkSlug(slug: string, productId?: string) {
    const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (existing && existing.id !== productId) {
        throw new AppError("DUPLICATE", `The slug "${slug}" is already used`);
    }
}

async function checkSkus(skus: string[], variantId?: string) {
    if (new Set(skus).size !== skus.length) {
        throw new AppError("VALIDATION_ERROR", "Each variant needs its own SKU");
    }
    const existing = await prisma.productVariant.findFirst({
        where: { sku: { in: skus }, id: { not: variantId } },
        select: { sku: true },
    });
    if (existing) throw new AppError("DUPLICATE", `The SKU "${existing.sku}" is already used`);
}

// All variants use the same option names, and no two have the same values
function checkOptions(allOptions: Options[]) {
    const names = allOptions.map((options) => JSON.stringify(Object.keys(options).sort()));
    if (new Set(names).size > 1) {
        throw new AppError("VALIDATION_ERROR", "All variants must use the same options");
    }
    const values = allOptions.map((options) =>
        JSON.stringify(Object.entries(options).sort(([a], [b]) => (a < b ? -1 : 1))).toLowerCase(),
    );
    if (new Set(values).size !== values.length) {
        throw new AppError("VALIDATION_ERROR", "Two variants have the same options");
    }
}

async function checkComboItems(items: ComboItemInput[]) {
    const variants = await prisma.productVariant.findMany({
        where: { id: { in: items.map((item) => item.variantId) } },
        select: { sku: true, isActive: true, product: { select: { type: true, status: true } } },
    });
    if (variants.length !== items.length) {
        throw new AppError("VALIDATION_ERROR", "A product in this combo was not found");
    }
    for (const { sku, isActive, product } of variants) {
        if (product.type === "COMBO") {
            throw new AppError("VALIDATION_ERROR", "A combo cannot contain another combo");
        }
        if (!isActive || product.status === "ARCHIVED") {
            throw new AppError("VALIDATION_ERROR", `"${sku}" is not for sale, so it cannot be in a combo`);
        }
    }
}

// ---- Data for Prisma ----

const getTitle = (options: Options) => Object.values(options).join(" / ");

const toImageRows = (images: { url: string; alt: string }[], productName: string) =>
    images.map(({ url, alt }, sortOrder) => ({ url, alt: alt || productName, sortOrder }));

const toComboRows = (items: ComboItemInput[]) =>
    items.map(({ variantId, quantity }, sortOrder) => ({ variantId, quantity, sortOrder }));

// Saves the variant together with the first line of its stock history
function toVariantRow(variant: CreateVariantInput, actorId: string) {
    return {
        ...variant,
        title: getTitle(variant.options) || "Default",
        movements:
            variant.stock > 0
                ? { create: { change: variant.stock, reason: "Opening stock", actorId } }
                : undefined,
    };
}

function getNewVariants(input: CreateProductInput): CreateVariantInput[] {
    switch (input.type) {
        case "SIMPLE":
            return [{ ...input.variant, options: {} }];
        case "VARIABLE":
            return input.variants;
        case "COMBO":
            return [{ ...input.variant, options: {}, stock: 0, lowStockAt: 0 }];
    }
}

// ---- Products ----

export async function getList({ page, limit, q, type, status, categoryId }: ProductListQuery) {
    const where: Prisma.ProductWhereInput = {
        type,
        status,
        categoryId,
        ...(q && {
            OR: [
                { name: { contains: q, mode: "insensitive" } },
                { brand: { contains: q, mode: "insensitive" } },
                { variants: { some: { sku: { contains: q, mode: "insensitive" } } } },
            ],
        }),
    };

    const [products, total] = await Promise.all([
        prisma.product.findMany({
            where,
            include: detailInclude,
            orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.product.count({ where }),
    ]);

    const data = products.map(withStock).map((product) => {
        const prices = product.variants.map((variant) => variant.price);
        return {
            id: product.id,
            type: product.type,
            name: product.name,
            slug: product.slug,
            brand: product.brand,
            status: product.status,
            isFeatured: product.isFeatured,
            category: product.category,
            imageUrl: product.images[0]?.url ?? null,
            minPrice: Math.min(...prices),
            maxPrice: Math.max(...prices),
            stock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
            variantCount: product.variants.length,
        };
    });
    const meta: PageMeta = { page, limit, total };
    return { data, meta };
}

export async function getById(id: string) {
    const product = await prisma.product.findUniqueOrThrow({ where: { id }, include: detailInclude });
    return withStock(product);
}

export async function create(actorId: string, input: CreateProductInput) {
    const slug = input.slug || slugify(input.name);
    if (!slug) throw new AppError("VALIDATION_ERROR", "Enter a slug in English letters");

    const variants = getNewVariants(input);
    const comboItems = input.type === "COMBO" ? input.comboItems : [];

    input.images.forEach((image) => checkImageUrl(image.url));
    if (input.type === "VARIABLE") checkOptions(variants.map((variant) => variant.options));
    await checkCategory(input.categoryId);
    await checkSlug(slug);
    await checkSkus(variants.map((variant) => variant.sku));
    if (input.type === "COMBO") await checkComboItems(comboItems);

    // One nested create is one transaction: everything is saved, or nothing
    const product = await prisma.product.create({
        data: {
            type: input.type,
            name: input.name,
            slug,
            description: cleanRichText(input.description),
            brand: input.brand,
            categoryId: input.categoryId,
            isFeatured: input.isFeatured,
            seoTitle: input.seoTitle,
            seoDescription: input.seoDescription,
            images: { create: toImageRows(input.images, input.name) },
            variants: { create: variants.map((variant) => toVariantRow(variant, actorId)) },
            comboItems: { create: toComboRows(comboItems) },
        },
        include: detailInclude,
    });
    return withStock(product);
}

export async function update(id: string, input: UpdateProductInput) {
    const { images, comboItems, slug, status, ...fields } = input;
    const current = await prisma.product.findUniqueOrThrow({
        where: { id },
        include: { variants: { where: { isActive: true }, select: { id: true } } },
    });

    if (slug && slug !== current.slug) {
        if (current.status !== "DRAFT") {
            throw new AppError("INVALID_STATUS", "The slug cannot change after publishing");
        }
        await checkSlug(slug, id);
    }
    if (status && status !== current.status) {
        if (!NEXT_STATUSES[current.status].includes(status)) {
            throw new AppError("INVALID_STATUS", "A published product cannot become a draft again");
        }
        if (status === "ACTIVE" && current.variants.length === 0) {
            throw new AppError("INVALID_STATUS", "Turn on at least one variant before publishing");
        }
    }
    if (comboItems) {
        if (current.type !== "COMBO") {
            throw new AppError("VALIDATION_ERROR", "Only a combo can contain other products");
        }
        await checkComboItems(comboItems);
    }
    if (fields.categoryId) await checkCategory(fields.categoryId);
    images?.forEach((image) => checkImageUrl(image.url));

    const product = await prisma.product.update({
        where: { id },
        data: {
            ...fields,
            description: fields.description && cleanRichText(fields.description),
            status,
            slug: slug || undefined, // an empty slug keeps the current one
            // A new list replaces the old one, in the given order
            images: images && {
                deleteMany: {},
                create: toImageRows(images, fields.name ?? current.name),
            },
            comboItems: comboItems && { deleteMany: {}, create: toComboRows(comboItems) },
        },
        include: detailInclude,
    });
    return withStock(product);
}

// ---- Variants ----

export async function addVariant(actorId: string, productId: string, input: CreateVariantInput) {
    const product = await prisma.product.findUniqueOrThrow({
        where: { id: productId },
        include: { variants: { select: { options: true } } },
    });
    if (product.type !== "VARIABLE") {
        throw new AppError("VALIDATION_ERROR", "Only a variable product can have more variants");
    }
    checkOptions([...product.variants.map((variant) => variant.options as Options), input.options]);
    await checkSkus([input.sku]);

    await prisma.productVariant.create({ data: { ...toVariantRow(input, actorId), productId } });
    return getById(productId);
}

export async function updateVariant(actorId: string, id: string, input: UpdateVariantInput) {
    const current = await prisma.productVariant.findUniqueOrThrow({
        where: { id },
        include: { product: { include: { variants: true } } },
    });
    const { product } = current;
    const others = product.variants.filter((variant) => variant.id !== id);

    if (input.options) {
        if (product.type !== "VARIABLE") {
            throw new AppError("VALIDATION_ERROR", "Only a variable product has options");
        }
        checkOptions([...others.map((variant) => variant.options as Options), input.options]);
    }
    if (input.lowStockAt !== undefined && product.type === "COMBO") {
        throw new AppError("VALIDATION_ERROR", "A combo has no stock of its own");
    }
    if (
        input.isActive === false &&
        product.status === "ACTIVE" &&
        !others.some((variant) => variant.isActive)
    ) {
        throw new AppError("INVALID_STATUS", "A published product needs at least one active variant");
    }
    if (input.sku) await checkSkus([input.sku], id);

    await prisma.$transaction(async (tx) => {
        // Lock the row, so two price changes at once cannot log a wrong "before" value
        await tx.$queryRaw`SELECT id FROM product_variants WHERE id = ${id}::uuid FOR UPDATE`;
        const before = await tx.productVariant.findUniqueOrThrow({
            where: { id },
            select: { price: true, compareAtPrice: true },
        });
        const after = await tx.productVariant.update({
            where: { id },
            data: { ...input, title: input.options && getTitle(input.options) },
            select: { price: true, compareAtPrice: true },
        });

        if (after.compareAtPrice !== null && after.compareAtPrice <= after.price) {
            throw new AppError("VALIDATION_ERROR", "The old price must be higher than the price");
        }
        if (before.price !== after.price || before.compareAtPrice !== after.compareAtPrice) {
            await writeAudit(tx, {
                actorId,
                action: "price.update",
                entity: "ProductVariant",
                entityId: id,
                before,
                after,
            });
        }
    });
    return getById(product.id);
}

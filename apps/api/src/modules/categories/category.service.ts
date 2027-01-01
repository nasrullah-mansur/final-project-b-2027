import type { CategoryInput, UpdateCategoryInput } from "@shop/shared";
import { checkImageUrl } from "../../lib/cloudinary";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { slugify } from "../../lib/slug";

const ORDER = [{ sortOrder: "asc" as const }, { name: "asc" as const }];

// Two levels only: a parent must be a top-level category
async function checkParent(parentId: string, categoryId?: string) {
    if (parentId === categoryId) {
        throw new AppError("VALIDATION_ERROR", "A category cannot be its own parent");
    }

    const parent = await prisma.category.findUnique({ where: { id: parentId } });
    if (!parent) throw new AppError("VALIDATION_ERROR", "Parent category not found");
    if (parent.parentId) {
        throw new AppError("VALIDATION_ERROR", "A subcategory cannot have its own subcategories");
    }

    if (categoryId && (await prisma.category.count({ where: { parentId: categoryId } })) > 0) {
        throw new AppError("VALIDATION_ERROR", "This category has subcategories, so it must stay top-level");
    }
}

// For the shop: active categories only, as a tree
export function getTree() {
    return prisma.category.findMany({
        where: { parentId: null, isActive: true },
        orderBy: ORDER,
        select: {
            id: true,
            name: true,
            slug: true,
            imageUrl: true,
            children: {
                where: { isActive: true },
                orderBy: ORDER,
                select: { id: true, name: true, slug: true, imageUrl: true },
            },
        },
    });
}

// For the admin panel: everything, as a flat list
export function getAll() {
    return prisma.category.findMany({ orderBy: ORDER });
}

export async function create(input: CategoryInput) {
    const slug = input.slug || slugify(input.name);
    if (!slug) throw new AppError("VALIDATION_ERROR", "Enter a slug in English letters");
    if (input.imageUrl) checkImageUrl(input.imageUrl);
    if (input.parentId) await checkParent(input.parentId);

    return prisma.category.create({ data: { ...input, slug } });
}

export async function update(id: string, input: UpdateCategoryInput) {
    if (input.imageUrl) checkImageUrl(input.imageUrl);
    if (input.parentId) await checkParent(input.parentId, id);

    // An empty slug keeps the current one, so old links do not break
    return prisma.category.update({ where: { id }, data: { ...input, slug: input.slug || undefined } });
}

export async function remove(id: string) {
    if ((await prisma.category.count({ where: { parentId: id } })) > 0) {
        throw new AppError("INVALID_STATUS", "Move or delete the subcategories first");
    }
    if ((await prisma.product.count({ where: { categoryId: id } })) > 0) {
        throw new AppError("INVALID_STATUS", "Move the products to another category first");
    }
    await prisma.category.delete({ where: { id } });
}
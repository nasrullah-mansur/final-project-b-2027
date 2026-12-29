import { z } from "zod";

export const categorySchema = z.object({
    name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
    // Empty means: create it from the name
    slug: z
        .string()
        .trim()
        .max(80, "Slug is too long")
        .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use only a-z, 0-9 and hyphens"),
    parentId: z.uuid().nullable(),
    imageUrl: z.url().nullable(),
    sortOrder: z.number("Enter a number").int().min(0).max(9999),
    isActive: z.boolean(),
});

export const createCategorySchema = categorySchema.extend({
    slug: categorySchema.shape.slug.default(""),
    parentId: categorySchema.shape.parentId.default(null),
    imageUrl: categorySchema.shape.imageUrl.default(null),
    sortOrder: categorySchema.shape.sortOrder.default(0),
    isActive: categorySchema.shape.isActive.default(true),
});

export const updateCategorySchema = categorySchema.partial();

export type CategoryInput = z.infer<typeof categorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export type Category = CategoryInput & { id: string };
import { createCategorySchema, updateCategorySchema } from "@shop/shared";
import { z } from "zod";
import { catchAsync } from "../../lib/catch-async";
import * as categoryService from "./category.service";

const paramsSchema = z.object({ id: z.uuid() });

export const getCategoryTree = catchAsync(async (_req, res) => {
    res.json({ data: await categoryService.getTree() });
});

export const getCategories = catchAsync(async (_req, res) => {
    res.json({ data: await categoryService.getAll() });
});

export const createCategory = catchAsync(async (req, res) => {
    const input = createCategorySchema.parse(req.body);
    res.status(201).json({ data: await categoryService.create(input) });
});

export const updateCategory = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    const input = updateCategorySchema.parse(req.body);
    res.json({ data: await categoryService.update(id, input) });
});

export const deleteCategory = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    await categoryService.remove(id);
    res.status(204).end();
});
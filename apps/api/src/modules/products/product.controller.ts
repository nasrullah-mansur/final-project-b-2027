import {
    createProductSchema,
    createVariantSchema,
    productListSchema,
    updateProductSchema,
    updateVariantSchema,
} from "@shop/shared";
import { z } from "zod";
import { catchAsync } from "../../lib/catch-async";
import * as productService from "./product.service";

const paramsSchema = z.object({ id: z.uuid() });

export const getProducts = catchAsync(async (req, res) => {
    res.json(await productService.getList(productListSchema.parse(req.query)));
});

export const getProduct = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    res.json({ data: await productService.getById(id) });
});

export const createProduct = catchAsync(async (req, res) => {
    const input = createProductSchema.parse(req.body);
    res.status(201).json({ data: await productService.create(req.user.id, input) });
});

export const updateProduct = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    const input = updateProductSchema.parse(req.body);
    res.json({ data: await productService.update(id, input) });
});

export const addVariant = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    const input = createVariantSchema.parse(req.body);
    res.status(201).json({ data: await productService.addVariant(req.user.id, id, input) });
});

export const updateVariant = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    const input = updateVariantSchema.parse(req.body);
    res.json({ data: await productService.updateVariant(req.user.id, id, input) });
});

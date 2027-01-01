import { adjustStockSchema, inventoryListSchema, stockHistorySchema } from "@shop/shared";
import { z } from "zod";
import { catchAsync } from "../../lib/catch-async";
import * as inventoryService from "./inventory.service";

const paramsSchema = z.object({ id: z.uuid() });

export const getInventory = catchAsync(async (req, res) => {
    res.json(await inventoryService.getList(inventoryListSchema.parse(req.query)));
});

export const getStockHistory = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    res.json(await inventoryService.getHistory(id, stockHistorySchema.parse(req.query)));
});

export const adjustStock = catchAsync(async (req, res) => {
    const { id } = paramsSchema.parse(req.params);
    const input = adjustStockSchema.parse(req.body);
    res.json({ data: await inventoryService.adjustStock(req.user.id, id, input) });
});

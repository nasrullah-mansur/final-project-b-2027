import { Router } from "express";
import { requirePermission } from "../../middleware/auth";
import * as inventoryController from "./inventory.controller";

// Admin: /api/v1/admin/inventory
export const inventoryRoutes = Router();
inventoryRoutes.get("/", ...requirePermission("inventory:write"), inventoryController.getInventory);

// Admin: /api/v1/admin/variants/:id/stock
export const variantStockRoutes = Router();
variantStockRoutes
    .route("/:id/stock")
    .all(...requirePermission("inventory:write"))
    .get(inventoryController.getStockHistory)
    .post(inventoryController.adjustStock);

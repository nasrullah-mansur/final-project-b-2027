import { Router } from "express";
import { requirePermission } from "../../middleware/auth";
import * as productController from "./product.controller";

// Admin: /api/v1/admin/products
export const adminProductRoutes = Router();
adminProductRoutes.use(...requirePermission("products:write"));
adminProductRoutes.get("/", productController.getProducts);
adminProductRoutes.post("/", productController.createProduct);
adminProductRoutes.get("/:id", productController.getProduct);
adminProductRoutes.patch("/:id", productController.updateProduct);
adminProductRoutes.post("/:id/variants", productController.addVariant);

// Admin: /api/v1/admin/variants
export const adminVariantRoutes = Router();
adminVariantRoutes.patch(
    "/:id",
    ...requirePermission("products:write"),
    productController.updateVariant,
);

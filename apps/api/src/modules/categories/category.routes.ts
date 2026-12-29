import { Router } from "express";
import { requirePermission } from "../../middleware/auth";
import * as categoryController from "./category.controller";

// Public: /api/v1/categories
export const categoryRoutes = Router();
categoryRoutes.get("/", categoryController.getCategoryTree);

// Admin: /api/v1/admin/categories
export const adminCategoryRoutes = Router();
adminCategoryRoutes.use(...requirePermission("products:write"));
adminCategoryRoutes.get("/", categoryController.getCategories);
adminCategoryRoutes.post("/", categoryController.createCategory);
adminCategoryRoutes.patch("/:id", categoryController.updateCategory);
adminCategoryRoutes.delete("/:id", categoryController.deleteCategory);
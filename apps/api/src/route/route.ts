import { Router } from "express";
import { adminCategoryRoutes, categoryRoutes } from "../modules/categories/category.routes";
import { dashboardRoutes } from "../modules/dashboard/dashboard.routes";
import { inventoryRoutes, variantStockRoutes } from "../modules/inventory/inventory.routes";
import { meRoutes } from "../modules/me/me.routes";
import { adminProductRoutes, adminVariantRoutes } from "../modules/products/product.routes";
import { uploadRoutes } from "../modules/uploads/upload.routes";

const mainRouteGroup = Router();


mainRouteGroup.use("/me", meRoutes);
mainRouteGroup.use("/admin/dashboard", dashboardRoutes);
mainRouteGroup.use("/categories", categoryRoutes);
mainRouteGroup.use("/admin/categories", adminCategoryRoutes);
mainRouteGroup.use("/admin/products", adminProductRoutes);
mainRouteGroup.use("/admin/variants", adminVariantRoutes, variantStockRoutes);
mainRouteGroup.use("/admin/inventory", inventoryRoutes);
mainRouteGroup.use("/admin/uploads", uploadRoutes);


export default mainRouteGroup;
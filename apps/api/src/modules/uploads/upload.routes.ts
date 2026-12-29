import { Router } from "express";
import { requirePermission } from "../../middleware/auth";
import * as uploadController from "./upload.controller";

// Admin: /api/v1/admin/uploads
export const uploadRoutes = Router();
uploadRoutes.post(
    "/signature",
    ...requirePermission("products:write"),
    uploadController.getUploadSignature,
);
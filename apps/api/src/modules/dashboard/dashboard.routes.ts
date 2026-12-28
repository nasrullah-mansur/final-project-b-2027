import { Router } from "express";
import { requirePermission } from "../../middleware/auth";
import * as dashboardController from "./dashboard.controller";

export const dashboardRoutes = Router();

dashboardRoutes.get("/", ...requirePermission("orders:read"), dashboardController.getDashboard);
import { Router } from "express";
import { dashboardRoutes } from "../modules/dashboard/dashboard.routes";
import { meRoutes } from "../modules/me/me.routes";

const mainRouteGroup = Router();


mainRouteGroup.use("/me", meRoutes);
mainRouteGroup.use("/admin/dashboard", dashboardRoutes);


export default mainRouteGroup;
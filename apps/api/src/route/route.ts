import { Router } from "express";
import { meRoutes } from "../modules/me/me.routes";

const mainRouteGroup = Router();


mainRouteGroup.use("/me", meRoutes);


export default mainRouteGroup;
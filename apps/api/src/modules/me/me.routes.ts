import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import * as meController from "./me.controller";

export const meRoutes = Router();

meRoutes.use(requireAuth);
meRoutes.get("/", meController.getMe);
meRoutes.patch("/", meController.updateMe);
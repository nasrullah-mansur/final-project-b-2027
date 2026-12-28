import { catchAsync } from "../../lib/catch-async";
import * as dashboardService from "./dashboard.service";

export const getDashboard = catchAsync(async (_req, res) => {
    res.json({ data: await dashboardService.getSummary() });
});
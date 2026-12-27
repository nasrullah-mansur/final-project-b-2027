import { updateMeSchema } from "@shop/shared";
import { catchAsync } from "../../lib/catch-async";
import * as meService from "./me.service";

export const getMe = catchAsync(async (req, res) => {
    res.json({ data: await meService.getProfile(req.user.id) });
});

export const updateMe = catchAsync(async (req, res) => {
    const input = updateMeSchema.parse(req.body);
    res.json({ data: await meService.updateProfile(req.user.id, input) });
});
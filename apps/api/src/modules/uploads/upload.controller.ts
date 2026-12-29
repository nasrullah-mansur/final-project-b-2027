import { uploadSchema } from "@shop/shared";
import type { RequestHandler } from "express";
import { createUploadSignature } from "../../lib/cloudinary";

export const getUploadSignature: RequestHandler = (req, res) => {
    const { folder } = uploadSchema.parse(req.body);
    res.json({ data: createUploadSignature(folder) });
};
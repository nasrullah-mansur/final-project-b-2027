import { z } from "zod";

export const uploadSchema = z.object({ folder: z.enum(["categories", "products"]) });

export type UploadFolder = z.infer<typeof uploadSchema>["folder"];

// uploadUrl is where the browser sends the file, fields go with it
export type UploadSignature = { uploadUrl: string; fields: Record<string, string> };
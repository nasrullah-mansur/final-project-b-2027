import { z } from "zod";

export const nameSchema = z.string().trim().min(2, "Name is too short").max(80, "Name is too long");

export const registerSchema = z.object({
    name: nameSchema,
    email: z.email("Enter a valid email"),
    password: z.string().min(8, "Use at least 8 characters").max(128, "Password is too long"),
});

export const loginSchema = z.object({
    email: z.email("Enter a valid email"),
    password: z.string().min(1, "Enter your password"),
});

export const updateMeSchema = z.object({ name: nameSchema });

export type UpdateMeInput = z.infer<typeof updateMeSchema>;
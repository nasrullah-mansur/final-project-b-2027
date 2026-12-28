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

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: z.email("Enter a valid email") });

export const resetPasswordSchema = z
    .object({
        password: registerSchema.shape.password,
        confirmPassword: z.string(),
    })
    .refine((values) => values.password === values.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match",
    });

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
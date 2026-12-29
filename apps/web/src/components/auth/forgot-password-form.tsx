"use client";

import { FormField } from "@/components/auth/form-field";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@shop/shared";
import Link from "next/link";
import { useForm } from "react-hook-form";

export function ForgotPasswordForm() {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting, isSubmitSuccessful },
    } = useForm<ForgotPasswordInput>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    });

    const onSubmit = handleSubmit(async ({ email }) => {
        const { error } = await authClient.requestPasswordReset({ email });
        if (error) setError("root", { message: getAuthErrorMessage(error) });
    });

    // Same message whether or not the account exists
    if (isSubmitSuccessful) {
        return <p role="status">If an account exists for this email, we have sent a reset link.</p>;
    }

    return (
        <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
            <FormField
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
            />
            {errors.root && (
                <p role="alert" className="text-sm text-red-600">
                    {errors.root.message}
                </p>
            )}
            <LoadingButton type="submit" className="w-full" isLoading={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send reset link"}
            </LoadingButton>
            <Link href="/login" className="block text-center text-sm underline">
                Back to log in
            </Link>
        </form>
    );
}
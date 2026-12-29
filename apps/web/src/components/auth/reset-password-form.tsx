"use client";

import { FormField } from "@/components/auth/form-field";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordInput } from "@shop/shared";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

export function ResetPasswordForm() {
    const token = useSearchParams().get("token");
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting, isSubmitSuccessful },
    } = useForm<ResetPasswordInput>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: { password: "", confirmPassword: "" },
    });

    if (!token) {
        return (
            <p>
                This link is not valid.{" "}
                <Link href="/forgot-password" className="underline">
                    Request a new one
                </Link>
            </p>
        );
    }

    const onSubmit = handleSubmit(async ({ password }) => {
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        if (error) setError("root", { message: getAuthErrorMessage(error) });
    });

    if (isSubmitSuccessful) {
        return (
            <p role="status">
                Your password has been changed.{" "}
                <Link href="/login" className="underline">
                    Log in
                </Link>
            </p>
        );
    }

    return (
        <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
            <FormField
                id="password"
                label="New password"
                type="password"
                autoComplete="new-password"
                error={errors.password?.message}
                {...register("password")}
            />
            <FormField
                id="confirmPassword"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
            />
            {errors.root && (
                <p role="alert" className="text-sm text-red-600">
                    {errors.root.message}
                </p>
            )}
            <LoadingButton type="submit" className="w-full" isLoading={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save new password"}
            </LoadingButton>
        </form>
    );
}
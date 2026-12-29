"use client";

import { FormField } from "@/components/auth/form-field";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { getSafeNext } from "@/lib/safe-next";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@shop/shared";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

export function RegisterForm() {
    const router = useRouter();
    const next = useSearchParams().get("next");
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<RegisterInput>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: "", email: "", password: "" },
    });

    const onSubmit = handleSubmit(async (values) => {
        const { error } = await authClient.signUp.email(values);
        if (error) {
            setError("root", { message: getAuthErrorMessage(error) });
            return;
        }
        router.replace(getSafeNext(next));
        router.refresh();
    });

    const loginUrl = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

    return (
        <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
            <FormField
                id="name"
                label="Name"
                autoComplete="name"
                error={errors.name?.message}
                {...register("name")}
            />
            <FormField
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
            />
            <FormField
                id="password"
                label="Password"
                type="password"
                autoComplete="new-password"
                error={errors.password?.message}
                {...register("password")}
            />
            {errors.root && (
                <p role="alert" className="text-sm text-red-600">
                    {errors.root.message}
                </p>
            )}
            <LoadingButton type="submit" className="w-full" isLoading={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Create account"}
            </LoadingButton>
            <p className="text-center text-sm">
                Already have an account?{" "}
                <Link href={loginUrl} className="underline">
                    Log in
                </Link>
            </p>
        </form>
    );
}
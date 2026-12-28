"use client";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { getSafeNext } from "@/lib/safe-next";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@shop/shared";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

export function LoginForm() {
    const router = useRouter();
    const next = useSearchParams().get("next");
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = handleSubmit(async (values) => {
        const { data, error } = await authClient.signIn.email(values);
        if (error) {
            setError("root", { message: getAuthErrorMessage(error) });
            return;
        }
        const homePath = data.user.role === "CUSTOMER" ? "/account" : "/admin";
        router.replace(getSafeNext(next, homePath));
        router.refresh();
    });

    const registerUrl = next ? `/register?next=${encodeURIComponent(next)}` : "/register";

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
            <FormField
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register("password")}
            />
            {errors.root && (
                <p role="alert" className="text-sm text-red-600">
                    {errors.root.message}
                </p>
            )}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Log in"}
            </Button>
            <p className="text-center text-sm">
                New here?{" "}
                <Link href={registerUrl} className="underline">
                    Create an account
                </Link>
            </p>
            <Link href="/forgot-password" className="block text-sm underline">
                Forgot password?
            </Link>
        </form>
    );
}
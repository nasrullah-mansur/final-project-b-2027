import { Brand } from "@/components/brand";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="grid min-h-dvh w-full grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
            <header className="flex flex-col justify-between bg-primary p-4 text-primary-foreground lg:p-12">
                <Brand />
                <p className="hidden max-w-md text-4xl leading-tight font-semibold tracking-tight lg:block">
                    Electric gadgets for everyday life.
                </p>
            </header>
            <main className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-10 lg:justify-center">
                {children}
            </main>
        </div>
    );
}
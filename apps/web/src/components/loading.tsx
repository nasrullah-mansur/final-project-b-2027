import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

// One grey block with a moving shine. Set the size with className.
export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-md bg-border/80",
                "after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-background/80 after:to-transparent motion-reduce:after:hidden",
                className,
            )}
        />
    );
}

// Appears after a short delay, so fast pages do not flicker
function Loading({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <div role="status" className="animate-in fade-in fill-mode-both delay-150 duration-300">
            <span className="sr-only">Loading</span>
            <div aria-hidden="true" className={className}>
                {children}
            </div>
        </div>
    );
}

const repeat = (count: number, render: (index: number) => ReactNode) =>
    Array.from({ length: count }, (_, index) => render(index));

// For forms: label, input and a button
export function FormLoading({ fields = 2 }: { fields?: number }) {
    return (
        <Loading className="space-y-4">
            {repeat(fields, (index) => (
                <div key={index} className="space-y-2">
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="h-11 rounded-lg" />
                </div>
            ))}
            <Skeleton className="h-11 rounded-lg" />
        </Loading>
    );
}

// For lists and tables
export function ListLoading({ rows = 5 }: { rows?: number }) {
    return (
        <Loading className="divide-y rounded-lg border">
            {repeat(rows, (index) => (
                <div key={index} className="flex items-center gap-4 p-3">
                    <div className="flex-1 space-y-2">
                        <Skeleton className={cn("h-4", index % 2 ? "w-2/5" : "w-3/5")} />
                        <Skeleton className="h-3.5 w-1/4" />
                    </div>
                    <Skeleton className="h-8 w-20 rounded-lg" />
                </div>
            ))}
        </Loading>
    );
}

// For number cards on the dashboard
export function CardsLoading({ count = 4 }: { count?: number }) {
    return (
        <Loading className="grid gap-4 sm:grid-cols-2">
            {repeat(count, (index) => (
                <div key={index} className="space-y-3 rounded-lg border p-4">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-7 w-16" />
                </div>
            ))}
        </Loading>
    );
}

// For label and value pairs, such as a profile
export function DetailsLoading({ rows = 3 }: { rows?: number }) {
    return (
        <Loading className="space-y-4">
            {repeat(rows, (index) => (
                <div key={index} className="space-y-2">
                    <Skeleton className="h-3.5 w-16" />
                    <Skeleton className="h-4 w-48" />
                </div>
            ))}
        </Loading>
    );
}

// For the admin menu
export function NavLoading() {
    return (
        <Loading className="flex gap-2 overflow-hidden md:flex-col">
            {repeat(6, (index) => (
                <Skeleton key={index} className="h-9 w-24 shrink-0 md:w-full" />
            ))}
        </Loading>
    );
}

// A whole page: title first, then any of the blocks above
export function PageLoading({ children = <ListLoading /> }: { children?: ReactNode }) {
    return (
        <>
            <div className="mb-6">
                <Loading>
                    <Skeleton className="h-8 w-44" />
                </Loading>
            </div>
            {children}
        </>
    );
}
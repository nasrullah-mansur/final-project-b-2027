import { buttonVariants } from "@/components/ui/button";
import type { PageMeta } from "@shop/shared";
import Link from "next/link";

type PaginationProps = { meta: PageMeta; getHref: (page: number) => string };

export function Pagination({ meta: { page, limit, total }, getHref }: PaginationProps) {
    const lastPage = Math.max(1, Math.ceil(total / limit));
    if (lastPage === 1) return null;

    const linkClass = buttonVariants({ variant: "outline", className: "h-10 px-4" });
    return (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-2">
            {page > 1 ? (
                <Link href={getHref(Math.min(page - 1, lastPage))} className={linkClass}>
                    Previous
                </Link>
            ) : (
                <span />
            )}
            <p className="text-sm text-muted-foreground">
                Page {page} of {lastPage}
            </p>
            {page < lastPage ? (
                <Link href={getHref(page + 1)} className={linkClass}>
                    Next
                </Link>
            ) : (
                <span />
            )}
        </nav>
    );
}

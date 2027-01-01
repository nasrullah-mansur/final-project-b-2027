"use client";

import { StockDialog } from "@/components/admin/stock-dialog";
import type { InventoryItem } from "@shop/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";

function StockText({ stock, lowStockAt }: Pick<InventoryItem, "stock" | "lowStockAt">) {
    if (stock > lowStockAt) return <span className="text-muted-foreground">In stock</span>;
    return <span className="text-destructive">{stock === 0 ? "Out of stock" : "Low stock"}</span>;
}

export function InventoryList({ items }: { items: InventoryItem[] }) {
    const router = useRouter();
    return (
        <ul className="divide-y rounded-lg border">
            {items.map(({ id, sku, title, stock, lowStockAt, product }) => (
                <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
                    <div className="min-w-0 flex-1 basis-48">
                        <Link
                            href={`/admin/products/${product.id}`}
                            className="block truncate font-medium hover:underline"
                        >
                            {product.name}
                            {product.type === "VARIABLE" && ` (${title})`}
                        </Link>
                        <p className="truncate text-sm text-muted-foreground">{sku}</p>
                    </div>
                    <p className="text-sm sm:text-right">
                        <span className="mr-2 text-lg font-semibold tabular-nums">{stock}</span>
                        <StockText stock={stock} lowStockAt={lowStockAt} />
                    </p>
                    <StockDialog variantId={id} name={sku} stock={stock} onSaved={() => router.refresh()} />
                </li>
            ))}
        </ul>
    );
}

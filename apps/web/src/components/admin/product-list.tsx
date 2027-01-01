import { StatusBadge, TypeBadge } from "@/components/admin/product-badges";
import { formatPrice } from "@/lib/money";
import type { ProductListItem } from "@shop/shared";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

function getPriceText({ minPrice, maxPrice }: ProductListItem) {
    if (minPrice === maxPrice) return formatPrice(minPrice);
    return `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`;
}

export function ProductList({ products }: { products: ProductListItem[] }) {
    return (
        <ul className="divide-y rounded-lg border">
            {products.map((product) => (
                <li
                    key={product.id}
                    className="relative flex items-center gap-3 p-3 hover:bg-muted/50 has-focus-visible:bg-muted/50"
                >
                    <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
                        {product.imageUrl ? (
                            <Image
                                src={product.imageUrl}
                                alt=""
                                width={112}
                                height={112}
                                className="size-full object-cover"
                            />
                        ) : (
                            <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground" />
                        )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                        {/* The link covers the whole row */}
                        <Link
                            href={`/admin/products/${product.id}`}
                            className="block truncate font-medium outline-none after:absolute after:inset-0 focus-visible:underline"
                        >
                            {product.name}
                        </Link>
                        <p className="truncate text-sm text-muted-foreground">
                            {product.category.name}
                            {product.brand && ` · ${product.brand}`}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            <StatusBadge status={product.status} />
                            <TypeBadge type={product.type} />
                        </div>
                    </div>
                    <div className="shrink-0 space-y-1 text-right text-sm tabular-nums">
                        <p className="font-medium">{getPriceText(product)}</p>
                        <p className={product.stock === 0 ? "text-destructive" : "text-muted-foreground"}>
                            {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
                        </p>
                        {product.type === "VARIABLE" && (
                            <p className="text-muted-foreground">
                                {product.variantCount} {product.variantCount === 1 ? "variant" : "variants"}
                            </p>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}

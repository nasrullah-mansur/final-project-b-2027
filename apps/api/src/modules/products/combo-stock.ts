import type { ProductStatus } from "@shop/shared";

type ComboPart = {
    quantity: number;
    variant: { stock: number; isActive: boolean; product: { status: ProductStatus } };
};

// How many full combos can be made from the products inside it.
// 10 chargers (1 each) and 7 cables (2 each) make 3 combos.
export function getComboStock(parts: ComboPart[]) {
    if (parts.length === 0) return 0;
    return Math.min(
        ...parts.map(({ quantity, variant }) =>
            variant.isActive && variant.product.status !== "ARCHIVED"
                ? Math.floor(variant.stock / quantity)
                : 0,
        ),
    );
}

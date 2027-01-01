import type {
    AdjustStockInput,
    InventoryListQuery,
    PageMeta,
    StockHistoryQuery,
} from "@shop/shared";
import type { Prisma } from "../../../generated/prisma/client";
import { writeAudit } from "../../lib/audit";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";

// Combos are not listed: their stock comes from the products inside them
export async function getList({ page, limit, q, lowStock }: InventoryListQuery) {
    const where: Prisma.ProductVariantWhereInput = {
        product: { type: { not: "COMBO" }, status: { not: "ARCHIVED" } },
        ...(lowStock && { stock: { lte: prisma.productVariant.fields.lowStockAt } }),
        ...(q && {
            OR: [
                { sku: { contains: q, mode: "insensitive" } },
                { product: { name: { contains: q, mode: "insensitive" } } },
            ],
        }),
    };

    const [data, total] = await Promise.all([
        prisma.productVariant.findMany({
            where,
            orderBy: [{ stock: "asc" }, { sku: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
            select: {
                id: true,
                sku: true,
                title: true,
                price: true,
                stock: true,
                lowStockAt: true,
                isActive: true,
                product: { select: { id: true, name: true, type: true, status: true } },
            },
        }),
        prisma.productVariant.count({ where }),
    ]);
    const meta: PageMeta = { page, limit, total };
    return { data, meta };
}

export async function getHistory(variantId: string, { page, limit }: StockHistoryQuery) {
    await prisma.productVariant.findUniqueOrThrow({ where: { id: variantId }, select: { id: true } });

    const [data, total] = await Promise.all([
        prisma.stockMovement.findMany({
            where: { variantId },
            orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.stockMovement.count({ where: { variantId } }),
    ]);
    const meta: PageMeta = { page, limit, total };
    return { data, meta };
}

export async function adjustStock(actorId: string, variantId: string, input: AdjustStockInput) {
    const { change, reason } = input;
    const variant = await prisma.productVariant.findUniqueOrThrow({
        where: { id: variantId },
        select: { product: { select: { type: true } } },
    });
    if (variant.product.type === "COMBO") {
        throw new AppError("VALIDATION_ERROR", "Change the stock of the products inside the combo");
    }

    return prisma.$transaction(async (tx) => {
        // Check and change in one query, so two requests at once cannot go below zero
        const [updated] = await tx.productVariant.updateManyAndReturn({
            where: { id: variantId, stock: { gte: -change } },
            data: { stock: { increment: change } },
            select: { id: true, sku: true, stock: true },
        });
        if (!updated) throw new AppError("OUT_OF_STOCK");

        await tx.stockMovement.create({ data: { variantId, change, reason, actorId } });
        await writeAudit(tx, {
            actorId,
            action: "stock.adjust",
            entity: "ProductVariant",
            entityId: variantId,
            before: { stock: updated.stock - change },
            after: { stock: updated.stock, reason },
        });
        return updated;
    });
}

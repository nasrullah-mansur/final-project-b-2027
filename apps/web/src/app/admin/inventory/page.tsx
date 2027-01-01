import { InventoryList } from "@/components/admin/inventory-list";
import { ListFilters } from "@/components/admin/list-filters";
import { Pagination } from "@/components/admin/pagination";
import { RequirePermission } from "@/components/admin/require-permission";
import { apiGetPage } from "@/lib/api-server";
import { toQueryString } from "@/lib/query-string";
import { inventoryListSchema, type InventoryItem } from "@shop/shared";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Inventory" };

async function Inventory({ searchParams }: Pick<PageProps<"/admin/inventory">, "searchParams">) {
    // A wrong value in the URL shows the full list instead of an error
    const parsed = inventoryListSchema.safeParse(await searchParams);
    const query = parsed.success ? parsed.data : inventoryListSchema.parse({});
    const { data: items, meta } = await apiGetPage<InventoryItem>(`/admin/inventory${toQueryString(query)}`);

    return (
        <>
            <ListFilters
                path="/admin/inventory"
                q={query.q ?? ""}
                placeholder="Search name or SKU"
                selects={[
                    {
                        name: "lowStock",
                        label: "All stock",
                        value: query.lowStock ? "true" : "",
                        options: [{ value: "true", label: "Low stock only" }],
                    },
                ]}
            />
            {items.length > 0 ? (
                <InventoryList items={items} />
            ) : (
                <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                    {query.lowStock && !query.q ? "Nothing is low on stock." : "No stock to show."}
                </p>
            )}
            <Pagination
                meta={meta}
                getHref={(page) => `/admin/inventory${toQueryString({ ...query, page })}`}
            />
        </>
    );
}

export default function AdminInventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
    return (
        <RequirePermission permission="inventory:write" path="/admin/inventory">
            <div className="mb-6 space-y-1">
                <h1 className="text-2xl font-semibold">Inventory</h1>
                <p className="text-sm text-muted-foreground">
                    Lowest stock first. Combos are not here, because their stock comes from other products.
                </p>
            </div>
            <Inventory searchParams={searchParams} />
        </RequirePermission>
    );
}

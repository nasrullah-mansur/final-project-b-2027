import { ListFilters } from "@/components/admin/list-filters";
import { Pagination } from "@/components/admin/pagination";
import { STATUS_LABELS, TYPE_LABELS } from "@/components/admin/product-badges";
import { ProductList } from "@/components/admin/product-list";
import { RequirePermission } from "@/components/admin/require-permission";
import { buttonVariants } from "@/components/ui/button";
import { apiGet, apiGetPage } from "@/lib/api-server";
import { toCategoryOptions } from "@/lib/category-options";
import { toQueryString } from "@/lib/query-string";
import {
    PRODUCT_STATUSES,
    PRODUCT_TYPES,
    productListSchema,
    type Category,
    type ProductListItem,
} from "@shop/shared";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Products" };

async function Products({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
    // A wrong value in the URL shows the full list instead of an error
    const parsed = productListSchema.safeParse(await searchParams);
    const query = parsed.success ? parsed.data : productListSchema.parse({});

    const [{ data: products, meta }, categories] = await Promise.all([
        apiGetPage<ProductListItem>(`/admin/products${toQueryString(query)}`),
        apiGet<Category[]>("/admin/categories"),
    ]);
    const hasFilters = Boolean(query.q || query.type || query.status || query.categoryId);

    return (
        <>
            <ListFilters
                path="/admin/products"
                q={query.q ?? ""}
                placeholder="Search name, brand or SKU"
                selects={[
                    {
                        name: "status",
                        label: "All statuses",
                        value: query.status ?? "",
                        options: PRODUCT_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
                    },
                    {
                        name: "type",
                        label: "All types",
                        value: query.type ?? "",
                        options: PRODUCT_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] })),
                    },
                    {
                        name: "categoryId",
                        label: "All categories",
                        value: query.categoryId ?? "",
                        options: toCategoryOptions(categories),
                    },
                ]}
            />
            {products.length > 0 ? (
                <ProductList products={products} />
            ) : (
                <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                    {hasFilters || query.page > 1
                        ? "No products match. Try other filters."
                        : "No products yet. Add the first one."}
                </p>
            )}
            <Pagination
                meta={meta}
                getHref={(page) => `/admin/products${toQueryString({ ...query, page })}`}
            />
        </>
    );
}

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
    return (
        <RequirePermission permission="products:write" path="/admin/products">
            <div className="mb-6 flex items-center justify-between gap-2">
                <h1 className="text-2xl font-semibold">Products</h1>
                <Link href="/admin/products/new" className={buttonVariants({ className: "h-10 px-4" })}>
                    <Plus aria-hidden="true" />
                    Add product
                </Link>
            </div>
            <Products searchParams={searchParams} />
        </RequirePermission>
    );
}

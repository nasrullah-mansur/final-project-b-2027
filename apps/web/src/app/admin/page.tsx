import { RequirePermission } from "@/components/admin/require-permission";
import { CardsLoading, PageLoading } from "@/components/loading";
import { apiGet, apiGetPage } from "@/lib/api-server";
import { getMe } from "@/lib/get-me";
import type { InventoryItem, ProductListItem } from "@shop/shared";
import Link from "next/link";

type DashboardSummary = { totalCustomers: number; newCustomers: number };
type Card = { label: string; value: number; href?: string };

const LOW_STOCK_ROWS = 5;

async function countProducts(status: string) {
    const { meta } = await apiGetPage<ProductListItem>(`/admin/products?status=${status}&limit=1`);
    return meta.total;
}

function Cards({ cards }: { cards: Card[] }) {
    return (
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {cards.map(({ label, value, href }) => (
                <div key={label} className="relative rounded-lg border p-4 has-[a]:hover:border-primary">
                    <dt className="text-sm text-muted-foreground">
                        {href ? (
                            <Link
                                href={href}
                                className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                            >
                                {label}
                            </Link>
                        ) : (
                            label
                        )}
                    </dt>
                    <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

function LowStock({ items }: { items: InventoryItem[] }) {
    return (
        <section className="space-y-3">
            <h2 className="text-lg font-semibold">Low stock</h2>
            {items.length === 0 ? (
                <p className="text-muted-foreground">Nothing is low on stock.</p>
            ) : (
                <ul className="divide-y rounded-lg border">
                    {items.map(({ id, title, stock, product }) => (
                        <li key={id} className="flex items-center gap-3 p-3">
                            <Link
                                href={`/admin/products/${product.id}`}
                                className="min-w-0 flex-1 truncate hover:underline"
                            >
                                {product.name}
                                {product.type === "VARIABLE" && ` (${title})`}
                            </Link>
                            <span className="shrink-0 text-sm text-destructive tabular-nums">
                                {stock === 0 ? "Out of stock" : `${stock} left`}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

// Each part is loaded only for people who may see it
async function Summary() {
    const { permissions } = await getMe("/admin");
    const canSeeProducts = permissions.includes("products:write");
    const canSeeStock = permissions.includes("inventory:write");

    const [customers, published, drafts, lowStock] = await Promise.all([
        apiGet<DashboardSummary>("/admin/dashboard"),
        canSeeProducts ? countProducts("ACTIVE") : 0,
        canSeeProducts ? countProducts("DRAFT") : 0,
        canSeeStock
            ? apiGetPage<InventoryItem>(`/admin/inventory?lowStock=true&limit=${LOW_STOCK_ROWS}`)
            : null,
    ]);

    const cards: Card[] = [
        ...(lowStock
            ? [{ label: "Low stock", value: lowStock.meta.total, href: "/admin/inventory?lowStock=true" }]
            : []),
        ...(canSeeProducts
            ? [
                  { label: "Published products", value: published, href: "/admin/products?status=ACTIVE" },
                  { label: "Draft products", value: drafts, href: "/admin/products?status=DRAFT" },
              ]
            : []),
        { label: "Total customers", value: customers.totalCustomers },
        { label: "New customers, last 7 days", value: customers.newCustomers },
    ];

    return (
        <div className="space-y-8">
            <Cards cards={cards} />
            {lowStock && <LowStock items={lowStock.data} />}
        </div>
    );
}

export default function AdminDashboardPage() {
    return (
        <RequirePermission
            permission="orders:read"
            path="/admin"
            fallback={
                <PageLoading>
                    <CardsLoading count={4} />
                </PageLoading>
            }
        >
            <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
            <Summary />
        </RequirePermission>
    );
}

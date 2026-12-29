import { RequirePermission } from "@/components/admin/require-permission";
import { CardsLoading, PageLoading } from "@/components/loading";
import { apiGet } from "@/lib/api-server";

type DashboardSummary = { totalCustomers: number; newCustomers: number };

async function Summary() {
    const summary = await apiGet<DashboardSummary>("/admin/dashboard");

    return (
        <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
                <dt className="text-sm text-gray-500">Total customers</dt>
                <dd className="text-2xl font-semibold">{summary.totalCustomers}</dd>
            </div>
            <div className="rounded-lg border p-4">
                <dt className="text-sm text-gray-500">New in the last 7 days</dt>
                <dd className="text-2xl font-semibold">{summary.newCustomers}</dd>
            </div>
        </dl>
    );
}

export default function AdminDashboardPage() {
    return (
        <RequirePermission
            permission="orders:read"
            path="/admin"
            fallback={
                <PageLoading>
                    <CardsLoading count={2} />
                </PageLoading>
            }
        >
            <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
            <Summary />
        </RequirePermission>
    );
}
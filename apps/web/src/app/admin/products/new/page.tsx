import { ProductCreate } from "@/components/admin/product-form/product-create";
import { RequirePermission } from "@/components/admin/require-permission";
import { FormLoading, PageLoading } from "@/components/loading";
import { apiGet } from "@/lib/api-server";
import { toCategoryOptions } from "@/lib/category-options";
import type { Category } from "@shop/shared";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Add product" };

async function NewProduct() {
    const categories = await apiGet<Category[]>("/admin/categories");
    if (categories.length === 0) {
        return (
            <p>
                Every product needs a category.{" "}
                <Link href="/admin/categories" className="text-primary underline">
                    Add a category first
                </Link>
                .
            </p>
        );
    }
    return <ProductCreate categories={toCategoryOptions(categories)} />;
}

export default function NewProductPage() {
    return (
        <RequirePermission
            permission="products:write"
            path="/admin/products/new"
            fallback={
                <PageLoading>
                    <FormLoading fields={5} />
                </PageLoading>
            }
        >
            <h1 className="mb-6 text-2xl font-semibold">Add product</h1>
            <NewProduct />
        </RequirePermission>
    );
}

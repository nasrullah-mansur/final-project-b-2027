import { StatusBadge, TypeBadge } from "@/components/admin/product-badges";
import { ProductInfoForm } from "@/components/admin/product-form/product-info-form";
import { StatusActions } from "@/components/admin/product-form/status-actions";
import { VariantEditor } from "@/components/admin/product-form/variant-editor";
import { RequirePermission } from "@/components/admin/require-permission";
import { FormLoading, PageLoading } from "@/components/loading";
import { apiGet } from "@/lib/api-server";
import { toCategoryOptions } from "@/lib/category-options";
import type { Category, ProductDetail } from "@shop/shared";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

export const metadata: Metadata = { title: "Edit product" };

const loading = (
    <PageLoading>
        <FormLoading fields={5} />
    </PageLoading>
);

async function EditProduct({ id }: { id: string }) {
    const [product, categories] = await Promise.all([
        apiGet<ProductDetail>(`/admin/products/${id}`),
        apiGet<Category[]>("/admin/categories"),
    ]);

    return (
        <div className="max-w-3xl space-y-6">
            <div className="space-y-3">
                <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Products
                </Link>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-2">
                        <h1 className="text-2xl font-semibold break-words">{product.name}</h1>
                        <div className="flex gap-1.5">
                            <StatusBadge status={product.status} />
                            <TypeBadge type={product.type} />
                        </div>
                    </div>
                    <StatusActions productId={product.id} status={product.status} />
                </div>
            </div>
            <VariantEditor product={product} />
            <ProductInfoForm product={product} categories={toCategoryOptions(categories)} />
        </div>
    );
}

async function Content({ params }: PageProps<"/admin/products/[id]">) {
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) notFound();
    return (
        <RequirePermission permission="products:write" path={`/admin/products/${id}`} fallback={loading}>
            <EditProduct key={id} id={id} />
        </RequirePermission>
    );
}

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
    return (
        <Suspense fallback={loading}>
            <Content {...props} />
        </Suspense>
    );
}

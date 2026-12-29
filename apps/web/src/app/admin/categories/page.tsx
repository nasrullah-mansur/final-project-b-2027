import { CategoryManager } from "@/components/admin/category-manager";
import { RequirePermission } from "@/components/admin/require-permission";
import { apiGet } from "@/lib/api-server";
import type { Category } from "@shop/shared";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Categories" };

async function CategoryList() {
    const categories = await apiGet<Category[]>("/admin/categories");
    return <CategoryManager categories={categories} />;
}

export default function AdminCategoriesPage() {
    return (
        <RequirePermission permission="products:write" path="/admin/categories">
            <h1 className="mb-6 text-2xl font-semibold">Categories</h1>
            <CategoryList />
        </RequirePermission>
    );
}
import type { Category } from "@shop/shared";

export type Option = { value: string; label: string };

// Each parent, followed by its own subcategories
export function toCategoryOptions(categories: Category[]): Option[] {
    return categories
        .filter((category) => !category.parentId)
        .flatMap((parent) => [
            { value: parent.id, label: parent.name },
            ...categories
                .filter((category) => category.parentId === parent.id)
                .map((child) => ({ value: child.id, label: `${parent.name} › ${child.name}` })),
        ]);
}

import { cn } from "@/lib/utils";
import type { ProductStatus, ProductType } from "@shop/shared";

export const TYPE_LABELS: Record<ProductType, string> = {
    SIMPLE: "Simple",
    VARIABLE: "Variable",
    COMBO: "Combo",
};

export const STATUS_LABELS: Record<ProductStatus, string> = {
    DRAFT: "Draft",
    ACTIVE: "Published",
    ARCHIVED: "Archived",
};

const STATUS_STYLES: Record<ProductStatus, string> = {
    DRAFT: "bg-muted text-muted-foreground",
    ACTIVE: "bg-secondary text-secondary-foreground",
    ARCHIVED: "border text-muted-foreground",
};

const badge = "inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium whitespace-nowrap";

export const StatusBadge = ({ status }: { status: ProductStatus }) => (
    <span className={cn(badge, STATUS_STYLES[status])}>{STATUS_LABELS[status]}</span>
);

export const TypeBadge = ({ type }: { type: ProductType }) => (
    <span className={cn(badge, "bg-accent text-accent-foreground")}>{TYPE_LABELS[type]}</span>
);

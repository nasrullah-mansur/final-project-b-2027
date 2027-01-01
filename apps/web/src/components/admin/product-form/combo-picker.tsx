"use client";

import { FieldError } from "@/components/admin/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import { formatPrice } from "@/lib/money";
import { toQueryString } from "@/lib/query-string";
import type { InventoryItem } from "@shop/shared";
import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getComboRowName, type ComboRow } from "./form-values";

type ComboPickerProps = {
    items: ComboRow[];
    onChange: (items: ComboRow[]) => void;
    error?: string;
    quantityErrors: (string | undefined)[];
};

const getSeparateTotal = (items: ComboRow[]) =>
    items.reduce((total, item) => total + item.price * (Number(item.quantity) || 0), 0);

// The same rule as the API: the product that runs out first decides
const getStock = (items: ComboRow[]) =>
    Math.min(...items.map((item) => Math.floor(item.stock / Math.max(1, Number(item.quantity) || 1))));

export function ComboPicker({ items, onChange, error, quantityErrors }: ComboPickerProps) {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState<InventoryItem[]>([]);
    const [message, setMessage] = useState("");

    // Waits until typing stops, and ignores an answer that comes back too late
    useEffect(() => {
        let isCurrent = true;
        const timer = setTimeout(async () => {
            try {
                const query = toQueryString({ q: search.trim(), limit: 20 });
                const found = await apiFetch<InventoryItem[]>("GET", `/admin/inventory${query}`);
                if (!isCurrent) return;
                setResults(found.filter((item) => item.isActive));
                setMessage("");
            } catch (err) {
                if (isCurrent) setMessage(getErrorMessage(err));
            }
        }, 300);
        return () => {
            isCurrent = false;
            clearTimeout(timer);
        };
    }, [search]);

    const addedIds = new Set(items.map((item) => item.variantId));
    const choices = results.filter((item) => !addedIds.has(item.id));

    function add({ id, sku, title, price, stock, product }: InventoryItem) {
        const name = getComboRowName(product.name, title);
        onChange([...items, { variantId: id, quantity: "1", name, sku, price, stock }]);
        setSearch("");
    }

    return (
        <div className="space-y-4">
            {items.length > 0 && (
                <>
                    <ul className="divide-y rounded-lg border">
                        {items.map((item, index) => (
                            <li key={item.variantId} className="space-y-1 p-3">
                                <div className="flex items-center gap-2">
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{item.name}</p>
                                        <p className="truncate text-sm text-muted-foreground">
                                            {formatPrice(item.price)} · {item.stock} in stock
                                        </p>
                                    </div>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={100}
                                        value={item.quantity}
                                        aria-label={`Quantity of ${item.name}`}
                                        aria-invalid={Boolean(quantityErrors[index])}
                                        className="h-10 w-18"
                                        onChange={(event) =>
                                            onChange(
                                                items.map((row, i) =>
                                                    i === index ? { ...row, quantity: event.target.value } : row,
                                                ),
                                            )
                                        }
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-lg"
                                        aria-label={`Remove ${item.name}`}
                                        onClick={() => onChange(items.filter((_, i) => i !== index))}
                                    >
                                        <X aria-hidden="true" />
                                    </Button>
                                </div>
                                <FieldError message={quantityErrors[index]} />
                            </li>
                        ))}
                    </ul>
                    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                        <div className="flex gap-1.5">
                            <dt className="text-muted-foreground">Price if bought separately:</dt>
                            <dd className="font-medium">{formatPrice(getSeparateTotal(items))}</dd>
                        </div>
                        <div className="flex gap-1.5">
                            <dt className="text-muted-foreground">Combos you can sell now:</dt>
                            <dd className="font-medium">{getStock(items)}</dd>
                        </div>
                    </dl>
                </>
            )}
            <FieldError message={error} />
            <div className="space-y-2">
                <Input
                    type="search"
                    value={search}
                    maxLength={100}
                    placeholder="Search products to add"
                    aria-label="Search products to add"
                    className="h-11"
                    onChange={(event) => setSearch(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") event.preventDefault(); // do not submit the form
                    }}
                />
                {message ? (
                    <FieldError message={message} />
                ) : choices.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No other products found.</p>
                ) : (
                    <ul className="max-h-64 divide-y overflow-y-auto rounded-lg border">
                        {choices.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    onClick={() => add(item)}
                                    className="flex w-full items-center gap-2 p-3 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted"
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate">
                                            {getComboRowName(item.product.name, item.title)}
                                        </span>
                                        <span className="block truncate text-muted-foreground">
                                            {item.sku} · {formatPrice(item.price)} · {item.stock} in stock
                                        </span>
                                    </span>
                                    <Plus aria-hidden="true" className="size-4 shrink-0" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

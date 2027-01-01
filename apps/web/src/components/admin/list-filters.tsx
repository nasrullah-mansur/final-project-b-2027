"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Option } from "@/lib/category-options";
import { toQueryString } from "@/lib/query-string";
import { LoaderCircle, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type FormEvent } from "react";

type Select = { name: string; label: string; value: string; options: Option[] };
type ListFiltersProps = { path: string; q: string; placeholder: string; selects: Select[] };

// The filters live in the URL, so a filtered list can be shared and the back button works
export function ListFilters({ path, q, placeholder, selects }: ListFiltersProps) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const [isPending, startTransition] = useTransition();
    const hasFilters = Boolean(q) || selects.some((select) => select.value);

    // Keeps the fields right when the URL changes from outside, such as the back button
    const urlValues = JSON.stringify({ q, ...Object.fromEntries(selects.map((s) => [s.name, s.value])) });
    useEffect(() => {
        for (const [name, value] of Object.entries(JSON.parse(urlValues) as Record<string, string>)) {
            const field = formRef.current?.elements.namedItem(name);
            if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = value;
        }
    }, [urlValues]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
        startTransition(() => router.push(path + toQueryString(values)));
    }

    return (
        <form
            ref={formRef}
            onSubmit={handleSubmit}
            role="search"
            aria-busy={isPending}
            className="mb-4 flex flex-wrap items-center gap-2"
        >
            <div className="relative w-full sm:w-64">
                {isPending ? (
                    <LoaderCircle
                        aria-hidden="true"
                        className="absolute top-3 left-3 size-4 animate-spin text-muted-foreground"
                    />
                ) : (
                    <Search aria-hidden="true" className="absolute top-3 left-3 size-4 text-muted-foreground" />
                )}
                <Input
                    type="search"
                    name="q"
                    maxLength={100}
                    defaultValue={q}
                    placeholder={placeholder}
                    aria-label={placeholder}
                    className="h-10 pl-9"
                />
            </div>
            {selects.map((select) => (
                <select
                    key={select.name}
                    name={select.name}
                    aria-label={select.label}
                    defaultValue={select.value}
                    onChange={(event) => event.currentTarget.form?.requestSubmit()}
                    className="h-10 min-w-0 flex-1 basis-2/5 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-44 sm:basis-auto"
                >
                    <option value="">{select.label}</option>
                    {select.options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ))}
            {hasFilters && (
                <Button
                    type="button"
                    variant="ghost"
                    className="h-10"
                    onClick={() => startTransition(() => router.push(path))}
                >
                    Clear
                </Button>
            )}
        </form>
    );
}

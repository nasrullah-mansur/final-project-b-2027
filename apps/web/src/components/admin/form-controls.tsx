import { Label } from "@/components/ui/label";
import type { Option } from "@/lib/category-options";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

const controlClass =
    "w-full rounded-lg border border-input bg-background px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm";

export function FieldError({ id, message }: { id?: string; message?: string }) {
    if (!message) return null;
    return (
        <p id={id} role="alert" className="text-sm text-destructive">
            {message}
        </p>
    );
}

// A titled box that groups related fields
export function FormSection({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className="space-y-4 rounded-lg border p-4">
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">{title}</h2>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {children}
        </section>
    );
}

type SelectFieldProps = ComponentProps<"select"> & {
    id: string;
    label: string;
    options: Option[];
    emptyLabel?: string;
    error?: string;
};

export function SelectField({ id, label, options, emptyLabel, error, ...props }: SelectFieldProps) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <select
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={cn(controlClass, "h-11")}
                {...props}
            >
                {emptyLabel && <option value="">{emptyLabel}</option>}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <FieldError id={`${id}-error`} message={error} />
        </div>
    );
}

type TextareaFieldProps = ComponentProps<"textarea"> & { id: string; label: string; error?: string };

export function TextareaField({ id, label, error, ...props }: TextareaFieldProps) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <textarea
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={cn(controlClass, "block py-2")}
                {...props}
            />
            <FieldError id={`${id}-error`} message={error} />
        </div>
    );
}

export function CheckboxField({
    id,
    label,
    ...props
}: ComponentProps<"input"> & { id: string; label: string }) {
    return (
        <Label htmlFor={id} className="min-h-11">
            <input id={id} type="checkbox" className="size-4 accent-primary" {...props} />
            {label}
        </Label>
    );
}

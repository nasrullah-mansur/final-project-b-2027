"use client";

import { FieldError } from "@/components/admin/form-controls";
import { FormField } from "@/components/auth/form-field";
import { LoadingButton } from "@/components/loading-button";
import { Button } from "@/components/ui/button";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import { toNumber } from "@/lib/money";
import { Dialog } from "@base-ui/react/dialog";
import { adjustStockSchema, type StockMovement } from "@shop/shared";
import { X } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";

const REASONS = ["New stock arrived", "Damaged", "Count correction"];

const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

type StockDialogProps = { variantId: string; name: string; stock: number; onSaved: () => void };

function StockForm({ variantId, stock, onDone }: { variantId: string; stock: number; onDone: () => void }) {
    const id = useId();
    const [direction, setDirection] = useState<1 | -1>(1);
    const [amount, setAmount] = useState("");
    const [reason, setReason] = useState("");
    const [isPending, setIsPending] = useState(false);
    const [errors, setErrors] = useState<{ change?: string; reason?: string; root?: string }>({});

    const change = direction * toNumber(amount);
    const nextStock = stock + (Number.isNaN(change) ? 0 : change);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        event.stopPropagation(); // the dialog can be inside another form
        const input = adjustStockSchema.safeParse({ change, reason });
        if (!input.success) {
            const { change, reason } = input.error.flatten().fieldErrors;
            return setErrors({ change: change?.[0], reason: reason?.[0] });
        }
        if (toNumber(amount) < 0) return setErrors({ change: "Enter a number above 0" });
        if (nextStock < 0) return setErrors({ change: `Only ${stock} in stock` });

        setErrors({});
        setIsPending(true);
        try {
            await apiFetch("POST", `/admin/variants/${variantId}/stock`, input.data);
            onDone();
        } catch (err) {
            setErrors({ root: getErrorMessage(err) });
            setIsPending(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div role="group" aria-label="Change" className="grid grid-cols-2 gap-2">
                {([1, -1] as const).map((value) => (
                    <Button
                        key={value}
                        type="button"
                        variant={direction === value ? "default" : "outline"}
                        aria-pressed={direction === value}
                        className="h-10"
                        onClick={() => setDirection(value)}
                    >
                        {value === 1 ? "Add" : "Remove"}
                    </Button>
                ))}
            </div>
            <FormField
                id={`${id}-amount`}
                label="How many"
                type="number"
                min={1}
                step={1}
                value={amount}
                error={errors.change}
                onChange={(event) => {
                    setAmount(event.target.value);
                    setErrors({});
                }}
            />
            <div className="space-y-2">
                <FormField
                    id={`${id}-reason`}
                    label="Reason"
                    maxLength={200}
                    value={reason}
                    error={errors.reason}
                    onChange={(event) => setReason(event.target.value)}
                />
                <div className="flex flex-wrap gap-1.5">
                    {REASONS.map((text) => (
                        <Button
                            key={text}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setReason(text)}
                        >
                            {text}
                        </Button>
                    ))}
                </div>
            </div>
            <p role="status" className="text-sm">
                Stock: {stock} → <strong className="font-semibold">{nextStock}</strong>
            </p>
            <FieldError message={errors.root} />
            <LoadingButton type="submit" className="h-11 w-full" isLoading={isPending}>
                Save stock
            </LoadingButton>
        </form>
    );
}

function StockHistory({ variantId }: { variantId: string }) {
    const [movements, setMovements] = useState<StockMovement[] | null>(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        let isCurrent = true;
        apiFetch<StockMovement[]>("GET", `/admin/variants/${variantId}/stock?limit=20`)
            .then((data) => isCurrent && setMovements(data))
            .catch((err) => isCurrent && setMessage(getErrorMessage(err)));
        return () => {
            isCurrent = false;
        };
    }, [variantId]);

    if (message) return <FieldError message={message} />;
    if (!movements) return <p className="text-sm text-muted-foreground">Loading...</p>;
    if (movements.length === 0) return <p className="text-sm text-muted-foreground">No changes yet.</p>;
    return (
        <ul className="divide-y text-sm">
            {movements.map(({ id, change, reason, createdAt }) => (
                <li key={id} className="flex items-start gap-3 py-2">
                    <span
                        className={`w-12 shrink-0 font-medium tabular-nums ${change < 0 ? "text-destructive" : ""}`}
                    >
                        {change > 0 ? `+${change}` : change}
                    </span>
                    <span className="min-w-0 flex-1 break-words">{reason}</span>
                    <time dateTime={createdAt} className="shrink-0 text-muted-foreground">
                        {formatDate(createdAt)}
                    </time>
                </li>
            ))}
        </ul>
    );
}

export function StockDialog({ variantId, name, stock, onSaved }: StockDialogProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
            <Dialog.Trigger
                render={<Button type="button" variant="outline" aria-label={`Change stock of ${name}`} />}
            >
                Change stock
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 overflow-y-auto rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
                    <div className="flex items-start justify-between gap-2">
                        <Dialog.Title className="min-w-0 text-lg font-semibold break-words">
                            Stock of {name}
                        </Dialog.Title>
                        <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close" />}>
                            <X aria-hidden="true" />
                        </Dialog.Close>
                    </div>
                    <StockForm
                        variantId={variantId}
                        stock={stock}
                        onDone={() => {
                            setIsOpen(false);
                            onSaved();
                        }}
                    />
                    <div className="space-y-1 border-t pt-4">
                        <h3 className="text-sm font-medium">History</h3>
                        <StockHistory variantId={variantId} />
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

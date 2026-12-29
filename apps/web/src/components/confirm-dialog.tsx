"use client";

import { LoadingButton } from "@/components/loading-button";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-client";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, useState, type ReactElement } from "react";

type ConfirmDialogProps = {
    trigger: ReactElement; // the button that opens the dialog
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>; // if it throws, the dialog stays open and shows the error
};

export function ConfirmDialog({
    trigger,
    title,
    description,
    confirmLabel,
    onConfirm,
}: ConfirmDialogProps) {
    const cancelRef = useRef<HTMLButtonElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [message, setMessage] = useState("");

    function handleOpenChange(open: boolean) {
        if (isPending) return; // do not close while the request is running
        setIsOpen(open);
        if (open) setMessage("");
    }

    async function handleConfirm() {
        setIsPending(true);
        setMessage("");
        try {
            await onConfirm();
            setIsOpen(false);
        } catch (err) {
            setMessage(getErrorMessage(err));
        } finally {
            setIsPending(false);
        }
    }

    return (
        <AlertDialog.Root open={isOpen} onOpenChange={handleOpenChange}>
            <AlertDialog.Trigger render={trigger} />
            <AlertDialog.Portal>
                <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <AlertDialog.Popup
                    initialFocus={cancelRef}
                    className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none"
                >
                    <div className="space-y-2">
                        <AlertDialog.Title className="text-lg font-semibold break-words">
                            {title}
                        </AlertDialog.Title>
                        <AlertDialog.Description className="text-sm text-muted-foreground">
                            {description}
                        </AlertDialog.Description>
                    </div>
                    {message && (
                        <p role="alert" className="text-sm text-destructive">
                            {message}
                        </p>
                    )}
                    <div className="flex justify-end gap-2">
                        <AlertDialog.Close
                            ref={cancelRef}
                            disabled={isPending}
                            render={<Button variant="outline" className="h-10 px-4" />}
                        >
                            Cancel
                        </AlertDialog.Close>
                        <LoadingButton
                            className="h-10 bg-destructive px-4 text-white hover:bg-destructive/90"
                            isLoading={isPending}
                            onClick={handleConfirm}
                        >
                            {confirmLabel}
                        </LoadingButton>
                    </div>
                </AlertDialog.Popup>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
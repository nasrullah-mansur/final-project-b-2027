import { Button } from "@/components/ui/button";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";

type LoadingButtonProps = ComponentProps<typeof Button> & { isLoading: boolean };

export function LoadingButton({ isLoading, disabled, children, ...props }: LoadingButtonProps) {
    return (
        <Button disabled={disabled || isLoading} aria-busy={isLoading} {...props}>
            {isLoading && <LoaderCircle aria-hidden="true" className="animate-spin" />}
            {children}
        </Button>
    );
}
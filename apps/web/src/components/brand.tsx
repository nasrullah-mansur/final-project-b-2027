import { Zap } from "lucide-react";
import Link from "next/link";

export function Brand() {
    return (
        <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                <Zap aria-hidden="true" className="size-5 fill-current" />
            </span>
            My Shop
        </Link>
    );
}
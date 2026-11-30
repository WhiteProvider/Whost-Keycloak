import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TextLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> & {
    children: ReactNode;
    variant?: "default" | "muted";
    className?: string;
};

/** Lien textuel (mot de passe oublié, retour, aide…). */
export function TextLink(props: TextLinkProps) {
    const { children, variant = "default", className, ...anchorProps } = props;
    return (
        <a
            {...anchorProps}
            className={cn(
                "inline-flex items-center gap-1 rounded-sm font-medium underline-offset-4 transition-colors",
                "hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                variant === "default" ? "text-foreground" : "text-foreground-muted hover:text-foreground",
                className
            )}
        >
            {children}
        </a>
    );
}

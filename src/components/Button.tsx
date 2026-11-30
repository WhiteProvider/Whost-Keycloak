import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LoadingIndicator } from "./LoadingIndicator";

type Variant = "primary" | "secondary" | "ghost" | "danger";

type CommonProps = {
    /** Icône affichée avant le libellé. */
    icon?: ReactNode;
    /**
     * Affiche un indicateur (`aria-busy`). Le bouton n'est volontairement pas
     * désactivé : un bouton `disabled` est exclu des données soumises, ce qui
     * casserait les actions Keycloak portées par `name`/`value`.
     * La double soumission est bloquée par `useSubmitGuard`.
     */
    isLoading?: boolean;
    fullWidth?: boolean;
    size?: "md" | "lg";
    className?: string;
    children: ReactNode;
};

export type ButtonProps = CommonProps &
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
        href?: undefined;
    };

export type LinkButtonProps = CommonProps &
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
        href: string;
    };

const VARIANT: Record<Variant, string> = {
    primary:
        "bg-primary text-primary-foreground shadow-sm hover:bg-[color-mix(in_oklab,var(--wp-primary)_88%,var(--wp-background))] active:bg-[color-mix(in_oklab,var(--wp-primary)_80%,var(--wp-background))]",
    secondary:
        "border border-border bg-surface text-foreground shadow-xs hover:border-border-strong hover:bg-surface-hover active:bg-surface-muted",
    ghost: "text-foreground-muted hover:bg-surface-hover hover:text-foreground",
    danger: "bg-danger text-white shadow-sm hover:bg-[color-mix(in_oklab,var(--wp-danger)_88%,black)]"
};

const SIZE = {
    md: "h-10 px-4 text-sm",
    lg: "h-11 px-5 text-[0.9375rem]"
} as const;

function classesFor(variant: Variant, props: CommonProps) {
    const { fullWidth = true, size = "lg", className } = props;
    return cn(
        "relative inline-flex select-none items-center justify-center gap-2 rounded-control font-medium",
        "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring",
        "active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60 aria-busy:cursor-progress",
        SIZE[size],
        fullWidth && "w-full",
        VARIANT[variant],
        className
    );
}

function Content(props: { icon?: ReactNode; isLoading?: boolean; children: ReactNode }) {
    const { icon, isLoading, children } = props;
    return (
        <>
            {isLoading ? <LoadingIndicator size="sm" /> : icon}
            <span className="truncate">{children}</span>
        </>
    );
}

function createButton(variant: Variant) {
    function VariantButton(props: ButtonProps | LinkButtonProps) {
        if (props.href !== undefined) {
            const { icon, isLoading, fullWidth, size, className, children, ...anchorProps } = props;
            return (
                <a
                    {...anchorProps}
                    aria-busy={isLoading || undefined}
                    className={classesFor(variant, { fullWidth, size, className, children })}
                >
                    <Content icon={icon} isLoading={isLoading}>
                        {children}
                    </Content>
                </a>
            );
        }

        const {
            icon,
            isLoading,
            fullWidth,
            size,
            className,
            children,
            type = "button",
            ...buttonProps
        } = props;
        return (
            <button
                {...buttonProps}
                type={type}
                aria-busy={isLoading || undefined}
                className={classesFor(variant, {
                    fullWidth,
                    size,
                    className: cn(isLoading && "pointer-events-none", className),
                    children
                })}
            >
                <Content icon={icon} isLoading={isLoading}>
                    {children}
                </Content>
            </button>
        );
    }
    return VariantButton;
}

/** Action principale d'un formulaire (une seule par écran). Rendu en `<a>` si `href` est fourni. */
export const PrimaryButton = createButton("primary");

/** Action secondaire ou alternative. Rendu en `<a>` si `href` est fourni. */
export const SecondaryButton = createButton("secondary");

/** Action discrète (annuler, retour). */
export const GhostButton = createButton("ghost");

/** Action destructive confirmée (suppression d'un identifiant). */
export const DangerButton = createButton("danger");

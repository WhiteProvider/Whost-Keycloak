import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, InfoIcon } from "./icons";

export type AlertVariant = "success" | "warning" | "error" | "info";

export type AlertMessageProps = {
    variant: AlertVariant;
    title?: ReactNode;
    children: ReactNode;
    className?: string;
    id?: string;
};

const STYLE: Record<AlertVariant, { container: string; icon: string; Icon: typeof InfoIcon }> = {
    success: {
        container: "border-success-border bg-success-surface",
        icon: "text-success",
        Icon: CheckCircleIcon
    },
    warning: {
        container: "border-warning-border bg-warning-surface",
        icon: "text-warning",
        Icon: AlertTriangleIcon
    },
    error: {
        container: "border-danger-border bg-danger-surface",
        icon: "text-danger",
        Icon: AlertCircleIcon
    },
    info: { container: "border-info-border bg-info-surface", icon: "text-info", Icon: InfoIcon }
};

/**
 * Message de retour (Keycloak `message`, erreurs globales…).
 * Les erreurs et avertissements utilisent `role="alert"` (annonce immédiate),
 * les informations et succès `role="status"` (annonce polie).
 */
export function AlertMessage(props: AlertMessageProps) {
    const { variant, title, children, className, id } = props;
    const { container, icon, Icon } = STYLE[variant];

    return (
        <div
            id={id}
            role={variant === "error" || variant === "warning" ? "alert" : "status"}
            className={cn(
                "animate-fade-in flex gap-3 rounded-control border px-3.5 py-3 text-sm leading-6 text-foreground",
                container,
                className
            )}
        >
            <Icon className={cn("mt-[3px] size-4 shrink-0", icon)} />
            <div className="min-w-0 flex-1 break-words">
                {title !== undefined && <p className="font-medium">{title}</p>}
                <div className={cn(title !== undefined && "text-foreground-muted")}>{children}</div>
            </div>
        </div>
    );
}

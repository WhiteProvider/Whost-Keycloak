import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertCircleIcon } from "./icons";

export type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> & {
    /** Identifiant du champ : relie le libellé, l'aide et l'erreur. */
    id: string;
    label: ReactNode;
    /** Élément aligné à droite du libellé (ex. « Mot de passe oublié ? »). */
    labelAside?: ReactNode;
    hint?: ReactNode;
    /** Message d'erreur (déjà traduit / assaini). Active `aria-invalid`. */
    error?: ReactNode;
    /** Identifiant de l'élément d'erreur (permet de conserver ceux de Keycloak). */
    errorId?: string;
    /** Contenu placé dans le champ, à droite (ex. bouton afficher le mot de passe). */
    trailing?: ReactNode;
    /** Libellé visuellement masqué (reste lu par les lecteurs d'écran). */
    hideLabel?: boolean;
    /**
     * Signale le champ comme obligatoire (astérisque + `aria-required`) sans
     * validation native du navigateur : la validation reste celle de Keycloak
     * et les boutons « Annuler » restent utilisables.
     */
    markRequired?: boolean;
    inputClassName?: string;
    className?: string;
};

export const inputBaseClasses = cn(
    "block w-full min-w-0 rounded-control border border-border bg-input px-3.5 text-[0.9375rem] text-foreground",
    "placeholder:text-foreground-subtle shadow-xs",
    "transition-[border-color,box-shadow,background-color] duration-150 ease-out",
    "hover:border-border-strong",
    "focus:border-secondary focus:outline-none focus:ring-4 focus:ring-ring",
    "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-foreground-muted",
    "aria-invalid:border-danger aria-invalid:focus:ring-[color-mix(in_oklab,var(--wp-danger)_25%,transparent)]"
);

/**
 * Champ de formulaire accessible : libellé associé, aide et erreur reliées
 * par `aria-describedby`, état `aria-invalid`, marque des champs obligatoires.
 */
export function FormField(props: FormFieldProps) {
    const {
        id,
        label,
        labelAside,
        hint,
        error,
        errorId = `${id}-error`,
        trailing,
        hideLabel = false,
        markRequired = false,
        inputClassName,
        className,
        required,
        "aria-describedby": ariaDescribedByProp,
        ...inputProps
    } = props;

    const hintId = hint !== undefined ? `${id}-hint` : undefined;
    const hasError = error !== undefined && error !== null && error !== false && error !== "";

    const describedBy = [ariaDescribedByProp, hintId, hasError ? errorId : undefined]
        .filter(Boolean)
        .join(" ");

    return (
        <div className={cn("flex flex-col gap-1.5", className)}>
            <div className={cn("flex items-baseline justify-between gap-3", hideLabel && "sr-only")}>
                <label htmlFor={id} className="text-sm font-medium text-foreground">
                    {label}
                    {(required || markRequired) && (
                        <span aria-hidden="true" className="ms-0.5 text-danger">
                            *
                        </span>
                    )}
                </label>
                {labelAside}
            </div>
            <div className="relative">
                <input
                    id={id}
                    required={required}
                    aria-required={markRequired || undefined}
                    aria-invalid={hasError || undefined}
                    aria-describedby={describedBy || undefined}
                    className={cn(
                        inputBaseClasses,
                        "h-11",
                        trailing !== undefined && "pe-11",
                        inputClassName
                    )}
                    {...inputProps}
                />
                {trailing !== undefined && (
                    <div className="absolute inset-y-0 end-0 flex items-center pe-1.5">{trailing}</div>
                )}
            </div>
            {hint !== undefined && (
                <p id={hintId} className="text-[0.8125rem] leading-5 text-foreground-subtle">
                    {hint}
                </p>
            )}
            {hasError && <FieldError id={errorId}>{error}</FieldError>}
        </div>
    );
}

/** Message d'erreur de champ, annoncé poliment aux lecteurs d'écran. */
export function FieldError(props: { id: string; children: ReactNode }) {
    const { id, children } = props;
    return (
        <p
            id={id}
            aria-live="polite"
            className="flex items-start gap-1.5 text-[0.8125rem] leading-5 text-danger"
        >
            <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" />
            <span>{children}</span>
        </p>
    );
}

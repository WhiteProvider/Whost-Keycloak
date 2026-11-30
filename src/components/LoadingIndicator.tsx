import { cn } from "@/lib/cn";

export type LoadingIndicatorProps = {
    /** Texte annoncé aux lecteurs d'écran. Omettre si le contexte l'annonce déjà (ex. bouton `aria-busy`). */
    label?: string;
    size?: "sm" | "md" | "lg";
    className?: string;
};

const SIZE = {
    sm: "size-4",
    md: "size-5",
    lg: "size-8"
} as const;

/**
 * Indicateur de chargement.
 * Avec `label`, il est exposé comme `role="status"` ; sinon il est purement décoratif.
 */
export function LoadingIndicator(props: LoadingIndicatorProps) {
    const { label, size = "md", className } = props;

    const spinner = (
        <svg
            className={cn("animate-spin-slow", SIZE[size], className)}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            focusable="false"
        >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
    );

    if (label === undefined) {
        return spinner;
    }

    return (
        <span role="status" className="inline-flex items-center gap-2">
            {spinner}
            <span className="sr-only">{label}</span>
        </span>
    );
}

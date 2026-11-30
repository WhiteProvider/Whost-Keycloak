import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AuthCardProps = {
    /** Titre de la page (rendu en `<h1>`, une seule fois par page). */
    title: ReactNode;
    subtitle?: ReactNode;
    /** Icône décorative au-dessus du titre (OTP, clé d'accès, e-mail…). */
    icon?: ReactNode;
    /** Contenu placé entre l'en-tête et le corps (ex. compte en cours). */
    beforeContent?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** `false` : sans cadre (utile sur mobile ou dans la mise en page `split`). */
    framed?: boolean;
    className?: string;
};

/**
 * Carte d'authentification : en-tête (titre, sous-titre), contenu, pied.
 * Sur mobile, le cadre s'efface pour laisser respirer le formulaire.
 */
export function AuthCard(props: AuthCardProps) {
    const { title, subtitle, icon, beforeContent, children, footer, framed = true, className } = props;

    return (
        <section
            aria-labelledby="kc-page-title"
            className={cn(
                "animate-fade-in w-full",
                framed && "sm:rounded-card sm:border sm:border-border sm:bg-surface sm:p-8 sm:shadow-card",
                className
            )}
        >
            <header className="mb-6 flex flex-col gap-1.5">
                {icon !== undefined && (
                    <div
                        aria-hidden="true"
                        className="mb-3 inline-flex size-10 items-center justify-center rounded-control border border-border bg-surface-muted text-foreground [&>svg]:size-5"
                    >
                        {icon}
                    </div>
                )}
                <h1
                    id="kc-page-title"
                    className="text-[1.375rem] font-semibold leading-tight tracking-tight text-foreground text-balance"
                >
                    {title}
                </h1>
                {subtitle !== undefined && (
                    <p className="text-sm leading-6 text-foreground-muted text-pretty">{subtitle}</p>
                )}
            </header>
            {beforeContent}
            <div className="flex flex-col gap-5">{children}</div>
            {footer !== undefined && (
                <footer className="mt-6 border-t border-border pt-5 text-center text-sm text-foreground-muted">
                    {footer}
                </footer>
            )}
        </section>
    );
}

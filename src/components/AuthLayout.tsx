import type { ReactNode } from "react";
import type { BrandBackground } from "@/config/brand.types";
import { cn } from "@/lib/cn";

export type AuthLayoutProps = {
    layout: "centered" | "split";
    background: BrandBackground;
    /** Logo de la marque (généralement `<BrandLogo />`). */
    logo: ReactNode;
    /** Outils en haut à droite (langue, apparence). */
    toolbar?: ReactNode;
    /** Contenu du panneau de marque (mise en page `split`, grand écran). */
    aside?: { title: string; description: string };
    footer?: ReactNode;
    skipToContentLabel: string;
    children: ReactNode;
};

function Background(props: { background: BrandBackground; className?: string }) {
    const { background, className } = props;
    const base = cn("pointer-events-none absolute inset-0", className);

    switch (background.type) {
        case "plain":
            return null;
        case "grid":
            return <div aria-hidden="true" className={cn(base, "wp-bg-grid")} />;
        case "glow":
            return <div aria-hidden="true" className={cn(base, "wp-bg-glow")} />;
        case "image":
            return (
                <>
                    <div
                        aria-hidden="true"
                        className={cn(
                            base,
                            "bg-cover bg-center",
                            background.dark !== undefined && "dark:hidden"
                        )}
                        style={{ backgroundImage: `url("${background.light}")` }}
                    />
                    {background.dark !== undefined && (
                        <div
                            aria-hidden="true"
                            className={cn(base, "hidden bg-cover bg-center dark:block")}
                            style={{ backgroundImage: `url("${background.dark}")` }}
                        />
                    )}
                </>
            );
    }
}

function SkipLink(props: { label: string }) {
    return (
        <a
            href="#wp-main"
            className="sr-only z-50 rounded-control bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-card focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
            {props.label}
        </a>
    );
}

/**
 * Structure globale des pages d'authentification.
 * - `centered` : logo et carte centrés (style Linear / Vercel).
 * - `split` : panneau de marque à gauche dès 1024 px, formulaire à droite.
 * Repères ARIA : `aside` (panneau de marque), `header`, `main#wp-main`
 * (cible du lien d'évitement), `footer`.
 */
export function AuthLayout(props: AuthLayoutProps) {
    const { layout, background, logo, toolbar, aside, footer, skipToContentLabel, children } = props;

    if (layout === "split") {
        return (
            <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
                <SkipLink label={skipToContentLabel} />
                <aside className="relative hidden overflow-hidden border-e border-border bg-surface-muted lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
                    <Background background={background} />
                    <div className="relative">{logo}</div>
                    {aside !== undefined && (
                        <div className="relative max-w-md">
                            <p className="text-3xl font-semibold leading-tight tracking-tight text-foreground text-balance xl:text-4xl">
                                {aside.title}
                            </p>
                            <p className="mt-4 text-base leading-7 text-foreground-muted text-pretty">
                                {aside.description}
                            </p>
                        </div>
                    )}
                    <div className="relative h-px w-16 bg-border-strong" aria-hidden="true" />
                </aside>
                <div className="relative flex min-h-dvh flex-col">
                    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-4 sm:px-8">
                        <div className="lg:hidden">{logo}</div>
                        <div className="ms-auto flex items-center gap-2">{toolbar}</div>
                    </header>
                    <main
                        id="wp-main"
                        tabIndex={-1}
                        className="flex flex-1 items-start justify-center px-5 pb-10 pt-4 focus:outline-none sm:items-center sm:px-8"
                    >
                        <div className="w-full max-w-[400px]">{children}</div>
                    </main>
                    {footer !== undefined && <footer className="px-5 pb-6 sm:px-8">{footer}</footer>}
                </div>
            </div>
        );
    }

    return (
        <div className="relative isolate flex min-h-dvh flex-col overflow-x-hidden">
            <SkipLink label={skipToContentLabel} />
            <Background background={background} className="-z-10" />
            <header className="flex items-center justify-end gap-2 px-5 py-4 sm:px-8">{toolbar}</header>
            <main
                id="wp-main"
                tabIndex={-1}
                className="flex flex-1 flex-col items-center px-5 pb-10 pt-2 focus:outline-none sm:justify-center sm:pt-0"
            >
                <div className="w-full max-w-[420px]">
                    <div className="mb-8 flex justify-center">{logo}</div>
                    {children}
                </div>
            </main>
            {footer !== undefined && <footer className="px-5 pb-6 sm:px-8">{footer}</footer>}
        </div>
    );
}

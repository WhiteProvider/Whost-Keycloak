import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { KeyIcon } from "./icons";
import { LoadingIndicator } from "./LoadingIndicator";

export type SocialLoginButtonProps = {
    /**
     * URL fournie par Keycloak (`social.providers[].loginUrl`).
     * Ne jamais la construire à la main : elle porte l'état de la session
     * d'authentification (session_code, tab_id…) généré par le serveur.
     */
    href: string;
    /** Alias du fournisseur d'identité Keycloak (sert d'identifiant DOM `social-<alias>`). */
    alias: string;
    label: string;
    /** Logo du fournisseur (URL d'asset local). */
    logo?: { light: string; dark?: string };
    /** Mise en avant : bouton plein (fournisseur principal du realm). */
    featured?: boolean;
};

/**
 * Bouton de connexion via un fournisseur d'identité (OIDC / SAML / social).
 * Simple lien vers l'URL Keycloak : le flux de fédération reste
 * entièrement géré par le serveur.
 */
export function SocialLoginButton(props: SocialLoginButtonProps) {
    const { href, alias, label, logo, featured = false } = props;
    const [isNavigating, setIsNavigating] = useState(false);

    useEffect(() => {
        const reset = (event: PageTransitionEvent) => event.persisted && setIsNavigating(false);
        window.addEventListener("pageshow", reset);
        return () => window.removeEventListener("pageshow", reset);
    }, []);

    return (
        <a
            id={`social-${alias}`}
            href={href}
            aria-busy={isNavigating || undefined}
            onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
                    return;
                }
                setIsNavigating(true);
            }}
            className={cn(
                "group relative flex h-11 w-full items-center justify-center gap-2.5 rounded-control px-4 text-[0.9375rem] font-medium",
                "transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.99]",
                "aria-busy:pointer-events-none aria-busy:opacity-80",
                featured
                    ? "border border-border-strong bg-surface text-foreground shadow-sm hover:border-foreground-subtle hover:bg-surface-hover"
                    : "border border-border bg-surface text-foreground shadow-xs hover:border-border-strong hover:bg-surface-hover"
            )}
        >
            <span className="flex size-5 items-center justify-center" aria-hidden="true">
                {isNavigating ? (
                    <LoadingIndicator size="sm" />
                ) : logo !== undefined ? (
                    <>
                        <img
                            src={logo.light}
                            alt=""
                            className={cn("size-5 object-contain", logo.dark !== undefined && "dark:hidden")}
                        />
                        {logo.dark !== undefined && (
                            <img src={logo.dark} alt="" className="hidden size-5 object-contain dark:block" />
                        )}
                    </>
                ) : (
                    <KeyIcon className="size-4 text-foreground-muted" />
                )}
            </span>
            <span className="truncate">{label}</span>
        </a>
    );
}

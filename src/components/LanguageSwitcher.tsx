import { cn } from "@/lib/cn";
import { CheckIcon, ChevronDownIcon, GlobeIcon } from "./icons";
import { useDisclosureMenu } from "./useDisclosureMenu";

export type LanguageOption = {
    languageTag: string;
    label: string;
    /** URL de changement de langue fournie par Keycloak (`i18n.enabledLanguages[].href`). */
    href: string;
};

export type LanguageSwitcherProps = {
    currentLanguageTag: string;
    currentLabel: string;
    languages: LanguageOption[];
    label: string;
    className?: string;
};

/**
 * Sélecteur de langue (motif « disclosure » + liste de liens).
 * Chaque option est un lien Keycloak : la langue est négociée et mémorisée
 * côté serveur (cookie KEYCLOAK_LOCALE), sans logique côté client.
 */
export function LanguageSwitcher(props: LanguageSwitcherProps) {
    const { currentLanguageTag, currentLabel, languages, label, className } = props;
    const { isOpen, menuId, rootProps, triggerProps } = useDisclosureMenu();

    if (languages.length < 2) {
        return null;
    }

    return (
        <div {...rootProps} className={cn("relative", className)}>
            <button
                {...triggerProps}
                aria-label={`${label} : ${currentLabel}`}
                className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface/80 px-3 text-[0.8125rem] font-medium text-foreground-muted shadow-xs backdrop-blur",
                    "transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
            >
                <GlobeIcon className="size-3.5" />
                <span>{currentLanguageTag.toUpperCase()}</span>
                <ChevronDownIcon className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} />
            </button>
            <ul
                id={menuId}
                hidden={!isOpen}
                aria-label={label}
                className="animate-fade-in absolute end-0 z-20 mt-2 min-w-44 overflow-hidden rounded-control border border-border bg-surface p-1 shadow-card"
            >
                {languages.map(language => {
                    const isCurrent = language.languageTag === currentLanguageTag;
                    return (
                        <li key={language.languageTag}>
                            <a
                                href={language.href}
                                lang={language.languageTag}
                                hrefLang={language.languageTag}
                                aria-current={isCurrent || undefined}
                                className={cn(
                                    "flex items-center justify-between gap-3 rounded-[calc(var(--wp-radius)-4px)] px-2.5 py-2 text-sm",
                                    "focus-visible:bg-surface-hover focus-visible:outline-none hover:bg-surface-hover",
                                    isCurrent ? "font-medium text-foreground" : "text-foreground-muted"
                                )}
                            >
                                {language.label}
                                {isCurrent && <CheckIcon className="size-4 text-secondary" />}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

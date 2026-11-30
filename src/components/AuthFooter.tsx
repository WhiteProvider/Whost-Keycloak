import { cn } from "@/lib/cn";
import { ChevronDownIcon, LifeBuoyIcon, LockIcon } from "./icons";
import { useDisclosureMenu } from "./useDisclosureMenu";

export type FooterLink = {
    label: string;
    /** Précision affichée sous le libellé (adresse e-mail, nom de domaine). */
    detail?: string;
    href: string;
    /** Ouvre dans un nouvel onglet (sites, pages légales) ; sinon sur place (`mailto:`). */
    external?: boolean;
};

export type FooterLinkGroup = { label: string; links: FooterLink[] };

export type AuthFooterProps = {
    /** Libellé du bouton et nom accessible du menu (ex. « Aide et informations »). */
    menuLabel: string;
    groups: FooterLinkGroup[];
    poweredBy?: string;
    className?: string;
};

/** Pied de page : mention de sécurité et menu déroulant (support, sites, pages légales). */
export function AuthFooter(props: AuthFooterProps) {
    const { menuLabel, poweredBy, className } = props;
    const groups = props.groups.filter(group => group.links.length > 0);
    const { isOpen, menuId, rootProps, triggerProps } = useDisclosureMenu();

    if (groups.length === 0 && poweredBy === undefined) {
        return null;
    }

    return (
        <div
            className={cn(
                "flex flex-col items-center gap-3 text-[0.8125rem] text-foreground-subtle sm:flex-row sm:justify-between",
                className
            )}
        >
            {poweredBy !== undefined ? (
                <p className="inline-flex items-center gap-1.5">
                    <LockIcon className="size-3.5" />
                    {poweredBy}
                </p>
            ) : (
                <span />
            )}
            {groups.length > 0 && (
                <nav aria-label={menuLabel}>
                    <div {...rootProps} className="relative">
                        <button
                            {...triggerProps}
                            className={cn(
                                "inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface/80 px-3 text-[0.8125rem] font-medium text-foreground-muted shadow-xs backdrop-blur",
                                "transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            )}
                        >
                            <LifeBuoyIcon className="size-3.5" />
                            <span>{menuLabel}</span>
                            <ChevronDownIcon
                                className={cn("size-3.5 transition-transform", !isOpen && "rotate-180")}
                            />
                        </button>
                        <div
                            id={menuId}
                            hidden={!isOpen}
                            className={cn(
                                "animate-fade-in absolute bottom-full z-20 mb-2 w-64 max-w-[calc(100vw-2rem)] rounded-control border border-border bg-surface p-1 text-start shadow-card",
                                "start-1/2 -translate-x-1/2 sm:start-auto sm:end-0 sm:translate-x-0"
                            )}
                        >
                            {groups.map((group, index) => (
                                <div
                                    key={group.label}
                                    className={cn(index > 0 && "mt-1 border-t border-border pt-1")}
                                >
                                    <p className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-foreground-subtle">
                                        {group.label}
                                    </p>
                                    <ul aria-label={group.label}>
                                        {group.links.map(link => (
                                            <li key={link.href}>
                                                <a
                                                    href={link.href}
                                                    {...(link.external === true && {
                                                        target: "_blank",
                                                        rel: "noopener noreferrer"
                                                    })}
                                                    className={cn(
                                                        "flex flex-col rounded-[calc(var(--wp-radius)-4px)] px-2.5 py-1.5 text-sm text-foreground",
                                                        "focus-visible:bg-surface-hover focus-visible:outline-none hover:bg-surface-hover"
                                                    )}
                                                >
                                                    <span>{link.label}</span>
                                                    {link.detail !== undefined && (
                                                        <span className="text-xs text-foreground-subtle">
                                                            {link.detail}
                                                        </span>
                                                    )}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </nav>
            )}
        </div>
    );
}

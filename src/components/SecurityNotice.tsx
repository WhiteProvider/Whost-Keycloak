import { cn } from "@/lib/cn";
import { ShieldCheckIcon } from "./icons";

export type SecurityNoticeProps = {
    title: string;
    /** Texte déjà traduit (le domaine vérifiable y est inséré par l'appelant). */
    description: string;
    className?: string;
};

/**
 * Encart de prévention de l'hameçonnage : rappelle le domaine légitime
 * et les règles de sécurité. Purement informatif.
 */
export function SecurityNotice(props: SecurityNoticeProps) {
    const { title, description, className } = props;
    return (
        <aside
            aria-label={title}
            className={cn(
                "flex gap-3 rounded-control border border-border bg-surface-muted/60 px-3.5 py-3 text-[0.8125rem] leading-5",
                className
            )}
        >
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
            <div className="min-w-0">
                <p className="font-medium text-foreground">{title}</p>
                <p className="mt-0.5 text-foreground-muted">{description}</p>
            </div>
        </aside>
    );
}

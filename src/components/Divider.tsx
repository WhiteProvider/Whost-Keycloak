/** Séparateur horizontal avec libellé centré (« ou »). */
export function Divider(props: { label?: string }) {
    const { label } = props;

    if (label === undefined) {
        return <hr className="border-border" />;
    }

    return (
        <div className="flex items-center gap-3" role="separator" aria-label={label}>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
            <span
                className="text-xs font-medium uppercase tracking-wider text-foreground-subtle"
                aria-hidden="true"
            >
                {label}
            </span>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
        </div>
    );
}

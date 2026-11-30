import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className" | "id"> & {
    id: string;
    label: ReactNode;
    description?: ReactNode;
    className?: string;
};

/** Case à cocher native (accessibilité et envoi de formulaire natifs), stylée. */
export function Checkbox(props: CheckboxProps) {
    const { id, label, description, className, ...inputProps } = props;
    const descriptionId = description !== undefined ? `${id}-description` : undefined;

    return (
        <div className={cn("flex items-start gap-2.5", className)}>
            <input
                id={id}
                type="checkbox"
                aria-describedby={descriptionId}
                className="mt-0.5 size-4 shrink-0 cursor-pointer rounded-[4px] border-border-strong accent-[var(--wp-primary)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
                {...inputProps}
            />
            <div className="text-sm leading-5">
                <label htmlFor={id} className="cursor-pointer select-none text-foreground-muted">
                    {label}
                </label>
                {description !== undefined && (
                    <p id={descriptionId} className="text-[0.8125rem] text-foreground-subtle">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

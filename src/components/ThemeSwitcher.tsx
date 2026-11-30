import { useRef, type KeyboardEvent } from "react";
import type { ColorSchemePreference } from "@/config/brand.types";
import { cn } from "@/lib/cn";
import { MonitorIcon, MoonIcon, SunIcon } from "./icons";

export type ThemeSwitcherProps = {
    value: ColorSchemePreference;
    onChange: (value: ColorSchemePreference) => void;
    labels: {
        group: string;
        light: string;
        dark: string;
        system: string;
    };
    className?: string;
};

const OPTIONS: { value: ColorSchemePreference; Icon: typeof SunIcon }[] = [
    { value: "light", Icon: SunIcon },
    { value: "system", Icon: MonitorIcon },
    { value: "dark", Icon: MoonIcon }
];

/**
 * Sélecteur d'apparence (clair / système / sombre).
 * Motif ARIA « radiogroup » : une seule tabulation, flèches pour changer.
 */
export function ThemeSwitcher(props: ThemeSwitcherProps) {
    const { value, onChange, labels, className } = props;
    const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
        if (!keys.includes(event.key)) {
            return;
        }
        event.preventDefault();
        const currentIndex = OPTIONS.findIndex(option => option.value === value);
        const nextIndex = (() => {
            switch (event.key) {
                case "Home":
                    return 0;
                case "End":
                    return OPTIONS.length - 1;
                case "ArrowLeft":
                case "ArrowUp":
                    return (currentIndex - 1 + OPTIONS.length) % OPTIONS.length;
                default:
                    return (currentIndex + 1) % OPTIONS.length;
            }
        })();
        onChange(OPTIONS[nextIndex].value);
        buttonRefs.current[nextIndex]?.focus();
    };

    return (
        <div
            role="radiogroup"
            aria-label={labels.group}
            onKeyDown={onKeyDown}
            className={cn(
                "inline-flex items-center gap-0.5 rounded-full border border-border bg-surface/80 p-0.5 shadow-xs backdrop-blur",
                className
            )}
        >
            {OPTIONS.map(({ value: optionValue, Icon }, index) => {
                const isSelected = optionValue === value;
                const label = labels[optionValue];
                return (
                    <button
                        key={optionValue}
                        ref={element => {
                            buttonRefs.current[index] = element;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={label}
                        title={label}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => onChange(optionValue)}
                        className={cn(
                            "inline-flex size-7 items-center justify-center rounded-full transition-colors duration-150",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                                ? "bg-surface-muted text-foreground shadow-xs"
                                : "text-foreground-subtle hover:text-foreground"
                        )}
                    >
                        <Icon className="size-3.5" />
                    </button>
                );
            })}
        </div>
    );
}

import { useState, type KeyboardEvent } from "react";
import { FormField, type FormFieldProps } from "./FormField";
import { EyeIcon, EyeOffIcon } from "./icons";

export type PasswordFieldProps = Omit<FormFieldProps, "type" | "trailing"> & {
    showPasswordLabel: string;
    hidePasswordLabel: string;
    /** Avertissement affiché quand le verrouillage des majuscules est actif. */
    capsLockLabel?: string;
};

/**
 * Champ mot de passe avec bouton afficher / masquer (`aria-pressed`)
 * et détection du verrouillage des majuscules.
 * La valeur n'est jamais lue, copiée ni stockée par le composant.
 */
export function PasswordField(props: PasswordFieldProps) {
    const { showPasswordLabel, hidePasswordLabel, capsLockLabel, hint, onKeyUp, onKeyDown, ...fieldProps } =
        props;

    const [isRevealed, setIsRevealed] = useState(false);
    const [isCapsLockOn, setIsCapsLockOn] = useState(false);

    const trackCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
        if (typeof event.getModifierState === "function") {
            setIsCapsLockOn(event.getModifierState("CapsLock"));
        }
    };

    return (
        <FormField
            {...fieldProps}
            type={isRevealed ? "text" : "password"}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            onKeyDown={event => {
                trackCapsLock(event);
                onKeyDown?.(event);
            }}
            onKeyUp={event => {
                trackCapsLock(event);
                onKeyUp?.(event);
            }}
            hint={
                isCapsLockOn && capsLockLabel !== undefined ? (
                    <span className="font-medium text-warning">{capsLockLabel}</span>
                ) : (
                    hint
                )
            }
            trailing={
                <button
                    type="button"
                    onClick={() => setIsRevealed(value => !value)}
                    aria-controls={fieldProps.id}
                    aria-pressed={isRevealed}
                    aria-label={showPasswordLabel}
                    title={isRevealed ? hidePasswordLabel : showPasswordLabel}
                    className="inline-flex size-8 items-center justify-center rounded-[calc(var(--wp-radius)-2px)] text-foreground-subtle transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {isRevealed ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
            }
        />
    );
}

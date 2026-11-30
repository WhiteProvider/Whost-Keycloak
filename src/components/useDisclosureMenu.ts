import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

/**
 * Menu déroulant de liens (motif « disclosure ») : ouverture au clic, fermeture au clic extérieur,
 * à Échap et à la tabulation, flèches / Début / Fin pour passer d'un lien à l'autre.
 */
export function useDisclosureMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuId = useId();

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const onPointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            const menu = rootRef.current?.querySelector(`[id="${menuId}"]`);
            menu?.querySelector<HTMLAnchorElement>('a[aria-current="true"], a')?.focus();
        }
    }, [isOpen, menuId]);

    const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const links = Array.from(
            rootRef.current?.querySelectorAll<HTMLAnchorElement>(`[id="${menuId}"] a`) ?? []
        );
        const index = links.indexOf(document.activeElement as HTMLAnchorElement);
        switch (event.key) {
            case "Escape":
                event.preventDefault();
                setIsOpen(false);
                triggerRef.current?.focus();
                return;
            case "ArrowDown":
                event.preventDefault();
                links[(index + 1) % links.length]?.focus();
                return;
            case "ArrowUp":
                event.preventDefault();
                links[(index - 1 + links.length) % links.length]?.focus();
                return;
            case "Home":
                event.preventDefault();
                links[0]?.focus();
                return;
            case "End":
                event.preventDefault();
                links[links.length - 1]?.focus();
                return;
            case "Tab":
                setIsOpen(false);
                return;
        }
    };

    return {
        isOpen,
        menuId,
        rootProps: { ref: rootRef, onKeyDown: isOpen ? onMenuKeyDown : undefined },
        triggerProps: {
            ref: triggerRef,
            type: "button" as const,
            "aria-expanded": isOpen,
            "aria-controls": menuId,
            onClick: () => setIsOpen(value => !value)
        }
    };
}

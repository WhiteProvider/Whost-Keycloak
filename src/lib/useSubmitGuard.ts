import { useEffect, useRef, useState, type FormEvent } from "react";

/**
 * Empêche la double soumission d'un formulaire Keycloak sans désactiver
 * les boutons (les valeurs `name`/`value` du bouton émetteur restent envoyées).
 * La soumission elle-même reste native : aucun appel réseau n'est fait en JS.
 */
export function useSubmitGuard() {
    const isSubmittingRef = useRef(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // Retour arrière depuis le cache du navigateur (bfcache) : réarmer le formulaire.
        const onPageShow = (event: PageTransitionEvent) => {
            if (event.persisted) {
                isSubmittingRef.current = false;
                setIsSubmitting(false);
            }
        };
        window.addEventListener("pageshow", onPageShow);
        return () => window.removeEventListener("pageshow", onPageShow);
    }, []);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        if (isSubmittingRef.current) {
            event.preventDefault();
            return;
        }
        isSubmittingRef.current = true;
        setIsSubmitting(true);
    };

    return { isSubmitting, onSubmit };
}

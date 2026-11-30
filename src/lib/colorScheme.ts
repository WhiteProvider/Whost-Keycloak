import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColorScheme, ColorSchemePreference } from "@/config/brand.types";

/**
 * Seule donnée persistée par le thème : la préférence d'apparence.
 * Aucune donnée d'authentification n'est jamais stockée côté navigateur.
 * La même clé est lue par `public/keycloak-theme/login/early-color-scheme.js`.
 */
export const COLOR_SCHEME_STORAGE_KEY = "wp-identity:color-scheme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function isPreference(value: unknown): value is ColorSchemePreference {
    return value === "light" || value === "dark" || value === "system";
}

export function readStoredPreference(): ColorSchemePreference | undefined {
    try {
        const value = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
        return isPreference(value) ? value : undefined;
    } catch {
        return undefined;
    }
}

function writeStoredPreference(preference: ColorSchemePreference) {
    try {
        window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, preference);
    } catch {
        // Stockage indisponible (navigation privée stricte) : préférence non persistée.
    }
}

function getSystemScheme(): ColorScheme {
    return typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches
        ? "dark"
        : "light";
}

export function resolveColorScheme(preference: ColorSchemePreference): ColorScheme {
    return preference === "system" ? getSystemScheme() : preference;
}

export function applyColorScheme(scheme: ColorScheme) {
    const root = document.documentElement;
    root.classList.toggle("dark", scheme === "dark");
    root.style.colorScheme = scheme;
}

/**
 * Gère l'apparence : préférence de la marque, choix de l'utilisateur
 * (si autorisé) et suivi de `prefers-color-scheme`.
 */
export function useColorScheme(params: { brandDefault: ColorSchemePreference; allowUserToggle: boolean }) {
    const { brandDefault, allowUserToggle } = params;

    const [preference, setPreferenceState] = useState<ColorSchemePreference>(
        () => (allowUserToggle ? readStoredPreference() : undefined) ?? brandDefault
    );
    const [resolved, setResolved] = useState<ColorScheme>(() => resolveColorScheme(preference));

    useEffect(() => {
        const update = () => {
            const scheme = resolveColorScheme(preference);
            setResolved(scheme);
            applyColorScheme(scheme);
        };

        update();

        if (preference !== "system" || typeof window.matchMedia !== "function") {
            return;
        }

        const mediaQueryList = window.matchMedia(DARK_QUERY);
        mediaQueryList.addEventListener("change", update);
        return () => mediaQueryList.removeEventListener("change", update);
    }, [preference]);

    const setPreference = useCallback(
        (next: ColorSchemePreference) => {
            if (!allowUserToggle) {
                return;
            }
            writeStoredPreference(next);
            setPreferenceState(next);
        },
        [allowUserToggle]
    );

    return useMemo(() => ({ preference, resolved, setPreference }), [preference, resolved, setPreference]);
}

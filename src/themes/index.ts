import type { ThemeName } from "@/keycloak-theme/kc.gen";
import type { BrandConfig } from "@/config/brand.types";
import { whiteprovider } from "./whiteprovider";

/**
 * Registre des thèmes : nom du thème Keycloak → configuration de marque.
 * Le type `Record<ThemeName, …>` garantit à la compilation que chaque thème
 * déclaré dans `vite.config.ts` possède sa configuration.
 */
export const themes: Record<ThemeName, BrandConfig> = {
    "Whost-Theme": whiteprovider
};

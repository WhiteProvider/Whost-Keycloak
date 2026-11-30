import type { ThemeName } from "@/keycloak-theme/kc.gen";
import { themes } from "@/themes";
import type { BrandConfig } from "./brand.types";

export type * from "./brand.types";

export const FALLBACK_THEME_NAME: ThemeName = "wp-generic";

/** Configuration du thème actif ; thème générique si le nom est inconnu. */
export function getBrand(themeName: string): BrandConfig {
    return (themes as Record<string, BrandConfig | undefined>)[themeName] ?? themes[FALLBACK_THEME_NAME];
}

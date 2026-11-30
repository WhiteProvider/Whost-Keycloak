import "./account.css";
import type { BrandConfig } from "@/config/brand.types";
import { brandCssVariables } from "@/config/designTokens";
import { getBrand } from "@/config";

let activeBrand: BrandConfig | undefined;

/**
 * Applique la marque du thème actif à l'espace compte (variables CSS posées
 * via le CSSOM, compatible CSP) et la mémorise pour les composants
 * qui ne reçoivent pas le `kcContext` (en-tête).
 */
export function applyAccountBrand(themeName: string): BrandConfig {
    const brand = getBrand(themeName);
    const { style } = document.documentElement;
    brandCssVariables(brand).forEach(([name, value]) => style.setProperty(name, value));
    activeBrand = brand;
    return brand;
}

export function getAccountBrand(): BrandConfig | undefined {
    return activeBrand;
}

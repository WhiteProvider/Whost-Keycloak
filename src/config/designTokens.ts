import type { BrandConfig } from "./brand.types";

export const RADIUS_PX: Record<BrandConfig["radius"], string> = {
    sm: "6px",
    md: "10px",
    lg: "14px"
};

export const FONT_STACK: Record<NonNullable<BrandConfig["typography"]>["family"], string> = {
    inter: '"Inter Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    system: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif'
};

/** Variables CSS de couleur, de rayon et de police d'une marque. */
export function brandCssVariables(brand: BrandConfig): [string, string][] {
    return [
        ["--brand-primary-light", brand.colors.light.primary],
        ["--brand-primary-foreground-light", brand.colors.light.primaryForeground],
        ["--brand-secondary-light", brand.colors.light.secondary],
        ["--brand-secondary-foreground-light", brand.colors.light.secondaryForeground],
        ["--brand-primary-dark", brand.colors.dark.primary],
        ["--brand-primary-foreground-dark", brand.colors.dark.primaryForeground],
        ["--brand-secondary-dark", brand.colors.dark.secondary],
        ["--brand-secondary-foreground-dark", brand.colors.dark.secondaryForeground],
        ["--wp-radius", RADIUS_PX[brand.radius]],
        ["--wp-font-sans", FONT_STACK[brand.typography?.family ?? "inter"]]
    ];
}

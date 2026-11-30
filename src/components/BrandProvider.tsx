import { createContext, useContext, useLayoutEffect, useMemo, type ReactNode } from "react";
import type { BrandConfig, ColorScheme, ColorSchemePreference } from "@/config/brand.types";
import { brandCssVariables } from "@/config/designTokens";
import { useColorScheme } from "@/lib/colorScheme";

type BrandContextValue = {
    brand: BrandConfig;
    /** Nom affiché : celui de la marque, sinon le nom d'affichage du realm. */
    productName: string;
    colorScheme: {
        preference: ColorSchemePreference;
        resolved: ColorScheme;
        setPreference: (preference: ColorSchemePreference) => void;
    };
};

const BrandContext = createContext<BrandContextValue | undefined>(undefined);

/**
 * Applique la marque : variables CSS de couleur et de rayon, gestion
 * du mode clair / sombre. Les valeurs sont posées via le CSSOM
 * (`style.setProperty`), ce qui reste compatible avec une CSP stricte.
 */
export function BrandProvider(props: {
    brand: BrandConfig;
    fallbackProductName: string;
    children: ReactNode;
}) {
    const { brand, fallbackProductName, children } = props;

    const colorScheme = useColorScheme({
        brandDefault: brand.colorScheme.default,
        allowUserToggle: brand.colorScheme.allowUserToggle
    });

    useLayoutEffect(() => {
        const { style } = document.documentElement;
        const entries = brandCssVariables(brand);
        entries.forEach(([name, value]) => style.setProperty(name, value));
        return () => entries.forEach(([name]) => style.removeProperty(name));
    }, [brand]);

    const value = useMemo<BrandContextValue>(
        () => ({
            brand,
            productName: brand.productName ?? fallbackProductName,
            colorScheme
        }),
        [brand, fallbackProductName, colorScheme]
    );

    return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand(): BrandContextValue {
    const value = useContext(BrandContext);
    if (value === undefined) {
        throw new Error("useBrand() doit être utilisé sous <BrandProvider>.");
    }
    return value;
}

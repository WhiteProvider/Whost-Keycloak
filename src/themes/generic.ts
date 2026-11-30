import type { BrandConfig } from "@/config/brand.types";

/**
 * Thème de secours pour les realms sans personnalisation dédiée.
 * Le nom affiché est le « Display name » du realm Keycloak et le logo
 * est remplacé par un monogramme généré.
 */
export const generic: BrandConfig = {
    productName: undefined,
    colors: {
        light: {
            primary: "#18181b",
            primaryForeground: "#ffffff",
            secondary: "#6366f1",
            secondaryForeground: "#ffffff"
        },
        dark: {
            primary: "#fafafa",
            primaryForeground: "#18181b",
            secondary: "#818cf8",
            secondaryForeground: "#0b0b0f"
        }
    },
    background: { type: "plain" },
    layout: "centered",
    colorScheme: {
        default: "system",
        allowUserToggle: true
    },
    radius: "md",
    typography: { family: "inter" },
    legalLinks: [],
    showSecurityNotice: true,
    showPoweredBy: true
};

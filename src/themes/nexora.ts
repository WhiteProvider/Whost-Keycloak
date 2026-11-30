import type { BrandConfig } from "@/config/brand.types";
import mark from "@/assets/brands/nexora/mark.svg";
import markDark from "@/assets/brands/nexora/mark-dark.svg";
import whiteproviderLogo from "@/assets/brands/whiteprovider/logo.png";

/** Realm `nexora` — NEXORA ERP. Style premium, minimaliste. */
export const nexora: BrandConfig = {
    productName: "NEXORA",
    productSubtitle: "ERP",
    logo: {
        light: mark,
        dark: markDark,
        includesWordmark: false
    },
    colors: {
        light: {
            primary: "#3730a3",
            primaryForeground: "#ffffff",
            secondary: "#6366f1",
            secondaryForeground: "#ffffff"
        },
        dark: {
            primary: "#a5b4fc",
            primaryForeground: "#0b0b1a",
            secondary: "#818cf8",
            secondaryForeground: "#0b0b1a"
        }
    },
    background: { type: "glow" },
    layout: "centered",
    colorScheme: {
        default: "system",
        allowUserToggle: true
    },
    radius: "md",
    typography: { family: "inter" },
    legalLinks: [
        { kind: "legalNotice", href: "https://www.whiteprovider.pf/fr/mentions-legales" },
        { kind: "privacy", href: "https://www.whiteprovider.pf/fr/politique-de-confidentialite" }
    ],
    support: {
        email: "support@whiteprovider.pf"
    },
    featuredIdentityProvider: {
        alias: "whiteprovider",
        logo: { light: whiteproviderLogo }
    },
    showSecurityNotice: true,
    showPoweredBy: true
};

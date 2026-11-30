import type { BrandConfig } from "@/config/brand.types";
import logo from "@/keycloak-theme/email/resources/img/whiteprovider/logo.png";
import masthead from "@/assets/brands/whiteprovider/masthead-dark.png";
import altysLogo from "@/keycloak-theme/email/resources/img/altys/logo.png";

/**
 * Realm `whiteprovider-altyssystems` — WhiteProvider / Altys Systems, toutes organisations
 * confondues (Keycloak Organizations). Corporate premium.
 */
export const whiteprovider: BrandConfig = {
    // Un seul libellé : les deux noms partagent la même typographie à côté des logos.
    productName: "WhiteProvider & Altys Systems",
    logo: {
        light: logo,
        includesWordmark: false,
        accountMasthead: masthead
    },
    partnerLogo: { name: "Altys Systems", light: altysLogo },
    colors: {
        light: {
            primary: "#0a0a0b",
            primaryForeground: "#ffffff",
            secondary: "#2563eb",
            secondaryForeground: "#ffffff"
        },
        dark: {
            primary: "#fafafa",
            primaryForeground: "#0a0a0b",
            secondary: "#60a5fa",
            secondaryForeground: "#0a0a0b"
        }
    },
    background: { type: "grid" },
    layout: "split",
    colorScheme: {
        default: "system",
        allowUserToggle: true
    },
    radius: "sm",
    typography: { family: "inter" },
    legalLinks: [
        { kind: "legalNotice", href: "https://www.whiteprovider.pf/fr/mentions-legales" },
        { kind: "privacy", href: "https://www.whiteprovider.pf/fr/politique-de-confidentialite" }
    ],
    support: { url: "https://assistance.whost.app/" },
    organizations: [
        {
            name: "WhiteProvider",
            website: "https://www.whiteprovider.pf/",
            supportEmail: "support@whiteprovider.pf"
        },
        {
            name: "Altys Systems",
            website: "https://www.altyssystems.net/",
            supportEmail: "support@altyssystems.net"
        }
    ],
    showSecurityNotice: true,
    showPoweredBy: false
};

/**
 * Configuration visuelle d'un client (une marque = un thème Keycloak).
 *
 * Les textes affichés (titre d'accueil, description, libellé du bouton SSO…)
 * ne sont pas ici : ils passent par le système i18n de Keycloakify
 * (`src/keycloak-theme/login/i18n.ts`) afin d'être traduits et validés
 * à la compilation pour chaque thème.
 */

export type ColorScheme = "light" | "dark";

export type ColorSchemePreference = ColorScheme | "system";

/** Valeurs CSS (hex, rgb(), oklch()…). */
export type BrandPalette = {
    /** Boutons principaux, éléments actifs. */
    primary: string;
    /** Texte posé sur `primary` (contraste AA minimum). */
    primaryForeground: string;
    /** Accent : anneau de focus, halos, liens actifs. */
    secondary: string;
    secondaryForeground: string;
};

export type BrandBackground =
    | { type: "plain" }
    | { type: "grid" }
    | { type: "glow" }
    | {
          type: "image";
          /** URL d'un asset importé (`import bg from "@/assets/…"`). */
          light: string;
          dark?: string;
      };

export type BrandLogo = {
    /** URL d'un asset importé (SVG recommandé). */
    light: string;
    /** Variante pour le mode sombre. Par défaut : `light`. */
    dark?: string;
    /**
     * `true` si le fichier contient déjà le nom du produit.
     * Sinon, le nom et le sous-titre sont rendus en texte à côté du logo.
     */
    includesWordmark: boolean;
    /**
     * Image du bandeau (fond sombre) de l'espace compte, qui n'accepte qu'une image.
     * Par défaut : `dark ?? light`.
     */
    accountMasthead?: string;
};

/** Logo d'une marque associée, affiché à droite du logo principal. */
export type BrandPartnerLogo = {
    /** Nom de la marque associée (texte alternatif). */
    name: string;
    light: string;
    dark?: string;
};

export type LegalLinkKind = "privacy" | "terms" | "legalNotice" | "cookies";

export type BrandOrganization = {
    name: string;
    /** URL du site (https://…). */
    website: string;
    supportEmail: string;
};

export type BrandConfig = {
    /** Nom du produit. `undefined` : nom d'affichage du realm Keycloak. */
    productName: string | undefined;
    productSubtitle?: string;
    logo?: BrandLogo;
    partnerLogo?: BrandPartnerLogo;
    colors: {
        light: BrandPalette;
        dark: BrandPalette;
    };
    background: BrandBackground;
    /**
     * `centered` : carte centrée, minimaliste.
     * `split` : panneau de marque à gauche sur grand écran, formulaire à droite.
     */
    layout: "centered" | "split";
    colorScheme: {
        default: ColorSchemePreference;
        /** Affiche le sélecteur clair / sombre / système. */
        allowUserToggle: boolean;
    };
    /** Rayon des coins des composants. */
    radius: "sm" | "md" | "lg";
    /**
     * Police principale. `inter` : Inter embarquée dans le thème (aucun CDN).
     * `system` : police native du système. Défaut : `inter`.
     */
    typography?: { family: "inter" | "system" };
    legalLinks: { kind: LegalLinkKind; href: string }[];
    support?: {
        email?: string;
        url?: string;
    };
    /**
     * Sociétés derrière la marque : site et adresse de support de chacune, affichés dans
     * le pied de page, sur la page d'erreur et dans les e-mails.
     * Les adresses remplacent `support.email` et complètent `support.url`.
     */
    organizations?: BrandOrganization[];
    /**
     * Fournisseur d'identité mis en avant (bouton SSO principal).
     * L'alias doit correspondre à un Identity Provider configuré dans le realm :
     * le bouton n'apparaît que si Keycloak le fournit dans `social.providers`.
     */
    featuredIdentityProvider?: {
        alias: string;
        logo?: { light: string; dark?: string };
    };
    /** Affiche l'encart de sécurité anti-hameçonnage. */
    showSecurityNotice: boolean;
    /** Affiche la mention « Sécurisé par WhiteProvider Identity ». */
    showPoweredBy: boolean;
};

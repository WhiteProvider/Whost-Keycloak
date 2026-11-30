import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { keycloakify } from "keycloakify/vite-plugin";
import path from "node:path";

/**
 * Chaque entrée de `themeName` devient un thème Keycloak sélectionnable
 * dans « Realm settings → Themes → Login theme ».
 * Toute nouvelle entrée doit avoir sa configuration dans `src/themes` (registre `src/themes/index.ts`)
 * (le typage `Record<ThemeName, BrandConfig>` l'impose à la compilation).
 */
const THEME_NAMES = ["wp-generic", "wp-nexora", "wp-whiteprovider"];

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        keycloakify({
            themeName: THEME_NAMES,
            themeVersion: process.env.THEME_VERSION ?? "1.3.0",
            groupId: "net.whiteprovider.identity",
            artifactId: "whiteprovider-identity-theme",
            accountThemeImplementation: "Single-Page",
            environmentVariables: [
                { name: "WP_UMAMI_SCRIPT_URL", default: "" },
                { name: "WP_UMAMI_WEBSITE_ID", default: "" }
            ],
            keycloakVersionTargets: {
                "22-to-25": false,
                "all-other-versions": "whiteprovider-identity-theme.jar"
            },
            startKeycloakOptions: {
                dockerImage: "quay.io/keycloak/keycloak:26.8.2"
            }
        })
    ],
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "src")
        }
    }
});

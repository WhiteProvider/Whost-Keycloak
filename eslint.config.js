import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
    {
        ignores: [
            "dist",
            "dist_keycloak",
            "storybook-static",
            ".tools",
            "public",
            "node_modules",
            "test-results",
            "playwright-report",
            // Fichiers recopiés par `keycloakify sync-extensions` (espace compte PatternFly).
            "src/keycloak-theme/account/**",
            "!src/keycloak-theme/account/KcPage.tsx",
            "src/keycloak-theme/shared/**"
        ]
    },
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommended,
            reactHooks.configs.flat.recommended
        ],
        languageOptions: {
            ecmaVersion: 2022,
            globals: globals.browser
        },
        plugins: {
            "react-refresh": reactRefresh
        },
        rules: {
            "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
            "no-labels": "off",
            // `ofTypeI18n` : valeur exposée par i18nBuilder uniquement pour en dériver le type I18n.
            "@typescript-eslint/no-unused-vars": ["error", { varsIgnorePattern: "^ofTypeI18n$" }],
            // Rendu de contenu HTML : uniquement via <SanitizedHtml> (kcSanitize).
            "no-restricted-syntax": [
                "error",
                {
                    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
                    message: "Utiliser <SanitizedHtml> (kcSanitize) pour afficher du HTML."
                }
            ]
        }
    },
    {
        files: ["src/components/SanitizedHtml.tsx"],
        rules: { "no-restricted-syntax": "off" }
    },
    {
        files: ["src/keycloak-theme/kc.gen.tsx"],
        rules: { "react-refresh/only-export-components": "off" }
    },
    {
        files: [
            "**/*.test.{ts,tsx}",
            "src/test/**",
            "**/*.stories.tsx",
            ".storybook/**",
            "*.config.ts",
            "e2e/**"
        ],
        languageOptions: { globals: { ...globals.browser, ...globals.node } },
        rules: { "react-refresh/only-export-components": "off" }
    }
);

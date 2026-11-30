import { defineConfig, devices } from "@playwright/test";

/**
 * Tests de bout en bout contre un vrai Keycloak (thème compilé installé).
 * Voir README, section « Validation de bout en bout ».
 */
export default defineConfig({
    testDir: "./e2e",
    globalSetup: "./e2e/register-session-provider.ts",
    fullyParallel: false,
    workers: 1,
    retries: 0,
    reporter: [["list"]],
    use: {
        baseURL: process.env.KEYCLOAK_URL ?? "http://localhost:8089",
        locale: "fr-FR",
        // `PLAYWRIGHT_CHANNEL=chromium` : Chromium complet (nouveau mode headless) au lieu de headless shell.
        channel: process.env.PLAYWRIGHT_CHANNEL,
        trace: "retain-on-failure",
        screenshot: "only-on-failure"
    },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "mobile", use: { ...devices["Pixel 7"] }, grepInvert: /@mutation/ }
    ]
});

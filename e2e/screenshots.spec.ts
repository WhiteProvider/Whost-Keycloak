import { expect, test } from "./fixtures";
import { openAccount, requestPasswordReset } from "./helpers";
import { mimePart, withSmtpSink } from "./smtp";

/**
 * Captures de référence des pages réelles (revue visuelle).
 * Lancement : npx playwright test e2e/screenshots.spec.ts --project=chromium
 */

const OUTPUT_DIR = process.env.SCREENSHOTS_DIR ?? "test-results/screenshots";

const smtp = withSmtpSink();

const pages = [
    { name: "workspace-e2e-login", url: "/realms/workspace-e2e/account" },
    { name: "whiteprovider-login", url: "/realms/whiteprovider-altyssystems/account" }
];

for (const { name, url } of pages) {
    for (const scheme of ["light", "dark"] as const) {
        test(`${name} — ${scheme}`, async ({ page }, testInfo) => {
            await page.addInitScript(
                value => window.localStorage.setItem("wp-identity:color-scheme", value),
                scheme
            );
            await page.goto(url);
            await expect(page.locator("h1")).toBeVisible();
            await page.waitForLoadState("networkidle");
            await page.screenshot({
                path: `${OUTPUT_DIR}/${name}-${scheme}-${testInfo.project.name}.png`,
                fullPage: true
            });
        });
    }
}

const accounts = [
    { name: "workspace-e2e-account", realm: "workspace-e2e", username: "bob", password: "e2e-Bob-Password!" },
    {
        name: "whiteprovider-account",
        realm: "whiteprovider-altyssystems",
        username: "alice",
        password: "e2e-Collab-A-Password!"
    }
];

for (const { name, realm, username, password } of accounts) {
    for (const scheme of ["light", "dark"] as const) {
        test(`${name} — ${scheme}`, async ({ page }, testInfo) => {
            await page.emulateMedia({ colorScheme: scheme });
            await openAccount(page, realm, username, password);
            await expect(page.locator("#email")).toBeVisible();
            await page.waitForLoadState("networkidle");
            await page.screenshot({
                path: `${OUTPUT_DIR}/${name}-${scheme}-${testInfo.project.name}.png`
            });
        });
    }
}

test("workspace-e2e-email — réinitialisation du mot de passe", async ({ page }, testInfo) => {
    const mail = await smtp.nextMailTo("bob@workspace-e2e.test", () =>
        requestPasswordReset(page, "workspace-e2e", "bob")
    );
    await page.setContent(mimePart(mail.raw, "text/html") ?? "");
    await page.screenshot({
        path: `${OUTPUT_DIR}/workspace-e2e-email-${testInfo.project.name}.png`,
        fullPage: true
    });
});

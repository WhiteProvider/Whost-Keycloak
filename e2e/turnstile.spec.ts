import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/**
 * Extension Keycloak `whiteprovider-turnstile` avec les clés de test publiques de Cloudflare
 * (realm `e2e/realms/turnstile.json`) : widget réel, vérification Siteverify réelle par Keycloak.
 */

const REALM = "turnstile-e2e";
const CHALLENGE_ORIGIN = "https://challenges.cloudflare.com";
const FAILED_MESSAGE = "La vérification anti-robot a échoué. Merci de réessayer.";

const tokenField = (page: Page) => page.locator('form input[name="cf-turnstile-response"]');

async function waitForToken(page: Page) {
    await expect(tokenField(page)).toHaveValue(/.+/, { timeout: 20_000 });
}

async function removeToken(page: Page) {
    await waitForToken(page);
    await page.evaluate(() =>
        document.querySelectorAll('input[name="cf-turnstile-response"]').forEach(input => input.remove())
    );
}

/** Ouvre l'espace compte et renvoie la réponse de la page de connexion vers laquelle il redirige. */
async function openLogin(page: Page, realm = REALM) {
    const loginResponse = page.waitForResponse(
        response =>
            response.url().includes(`/realms/${realm}/protocol/openid-connect/auth`) &&
            response.request().isNavigationRequest() &&
            response.frame() === page.mainFrame()
    );
    await page.goto(`/realms/${realm}/account`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    return loginResponse;
}

test.describe("Turnstile (extension Keycloak)", () => {
    test("connexion : widget dans le formulaire, iframe autorisée par la CSP, connexion réussie", async ({
        page
    }) => {
        const response = await openLogin(page);
        expect(response.headers()["content-security-policy"]).toContain(CHALLENGE_ORIGIN);
        await expect(page.locator("#kc-form-login #wp-turnstile")).toBeVisible();

        await waitForToken(page);
        await page.getByLabel("Identifiant ou adresse e-mail").fill("carol");
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Carol-Password!");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();

        await expect(page.locator("#email")).toHaveValue("carol@whiteprovider.test", { timeout: 20_000 });
    });

    test("connexion sans jeton : refusée par Keycloak, identifiant conservé", async ({ page }) => {
        await openLogin(page);
        await removeToken(page);
        await page.getByLabel("Identifiant ou adresse e-mail").fill("carol");
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Carol-Password!");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();

        await expect(page.getByText(FAILED_MESSAGE)).toBeVisible();
        await expect(page.getByLabel("Identifiant ou adresse e-mail")).toHaveValue("carol");
        await expect(page.getByLabel("Mot de passe", { exact: true })).toHaveValue("");

        await waitForToken(page);
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Carol-Password!");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();
        await expect(page.locator("#email")).toHaveValue("carol@whiteprovider.test", { timeout: 20_000 });
    });

    test("inscription : refusée sans jeton, compte créée avec jeton @mutation", async ({ page }) => {
        const suffix = Date.now().toString(36);
        await openLogin(page);
        await page.getByRole("link", { name: "Créer un compte" }).click();
        await expect(page.locator("#kc-register-form #wp-turnstile")).toBeVisible();

        const fill = async () => {
            await page.locator('[name="username"]').fill(`dave-${suffix}`);
            await page.locator('[name="email"]').fill(`dave-${suffix}@whiteprovider.test`);
            await page.locator('[name="firstName"]').fill("Dave");
            await page.locator('[name="lastName"]').fill("Durand");
            await page.locator('[name="password"]').fill("e2e-Dave-Password-123!");
            await page.locator('[name="password-confirm"]').fill("e2e-Dave-Password-123!");
        };

        await removeToken(page);
        await fill();
        await page.getByRole("button", { name: "Créer un compte" }).click();
        await expect(page.getByText(FAILED_MESSAGE)).toBeVisible();

        await waitForToken(page);
        await fill();
        await page.getByRole("button", { name: "Créer un compte" }).click();
        await expect(page.locator("#email")).toHaveValue(`dave-${suffix}@whiteprovider.test`, {
            timeout: 20_000
        });
    });

    test("realm sans Turnstile : ni widget ni ouverture de la CSP", async ({ page }) => {
        const response = await openLogin(page, "whiteprovider-altyssystems");

        expect(response.headers()["content-security-policy"] ?? "").not.toContain(CHALLENGE_ORIGIN);
        await expect(page.locator("#wp-turnstile")).toHaveCount(0);
    });
});

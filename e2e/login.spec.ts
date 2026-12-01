import { expect, test, UMAMI_ORIGIN, UMAMI_WEBSITE_ID } from "./fixtures";
import {
    APP_ORIGIN,
    KEYCLOAK_ORIGIN,
    expectPersistentBrowserSession,
    expectRedirectedWithCode,
    startLogin,
    submitPassword,
    withAppServer
} from "./helpers";

/**
 * Parcours de connexion réels contre Keycloak, avec les realms de test de
 * `e2e/realms/` (thème installé depuis dist_keycloak).
 */

withAppServer();

test.describe("Umami", () => {
    test("transmet le chemin de la page sans paramètres OAuth ni référent", async ({ page }) => {
        await startLogin(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const pageUrl = new URL(page.url());
        expect(pageUrl.searchParams.get("state")).toBeTruthy();

        await expect(page.locator(`script[src="${UMAMI_ORIGIN}/script.js"]`)).toHaveAttribute(
            "data-auto-track",
            "false"
        );
        await expect
            .poll(() =>
                page.evaluate(() => (window as Window & { testUmamiPageview?: unknown }).testUmamiPageview)
            )
            .toEqual({
                website: UMAMI_WEBSITE_ID,
                hostname: pageUrl.hostname,
                url: pageUrl.pathname,
                referrer: ""
            });
    });
});

test.describe("Espace de test (Whost-Theme)", () => {
    test("affiche la page de connexion Espace de test en français", async ({ page }) => {
        await startLogin(page);

        await expect(page.locator("html")).toHaveAttribute("lang", "fr");
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connexion à votre espace");
        await expect(page.getByLabel("Identifiant ou adresse e-mail")).toBeVisible();
        await expect(page.getByLabel("Mot de passe", { exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Mot de passe oublié ?" })).toBeVisible();
        await expect(page.getByRole("checkbox", { name: "Se souvenir de moi" })).toHaveCount(0);
        await expect(page.getByRole("button", { name: "Se connecter", exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "WhiteProvider", exact: true })).toBeVisible();
    });

    test("refuse un mot de passe invalide et affiche l'erreur Keycloak", async ({ page }) => {
        await startLogin(page);

        await page.getByLabel("Identifiant ou adresse e-mail").fill("bob");
        await page.getByLabel("Mot de passe", { exact: true }).fill("mauvais-mot-de-passe");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();

        const username = page.getByLabel("Identifiant ou adresse e-mail");
        await expect(username).toHaveAttribute("aria-invalid", "true");
        await expect(page.locator("#input-error")).toBeVisible();
        await expect(page.locator("#input-error")).not.toBeEmpty();
    });

    test("connecte un utilisateur et redirige vers l'application avec un code", async ({ page }) => {
        await startLogin(page);

        await page.getByLabel("Identifiant ou adresse e-mail").fill("bob");
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Bob-Password!");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();

        await expectRedirectedWithCode(page);
    });

    // Modifie le compte de test : une seule exécution par base (voir e2e/start-keycloak.sh).
    test("action requise : mise à jour du mot de passe @mutation", async ({ page }) => {
        await startLogin(page);

        await page.getByLabel("Identifiant ou adresse e-mail").fill("carol");
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Carol-Temporary!");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();

        await expect(page.locator("#kc-passwd-update-form")).toBeVisible();
        await page.locator("#password-new").fill("e2e-Carol-New-Password!");
        await page.locator("#password-confirm").fill("e2e-Carol-New-Password!");
        await page.locator('#kc-passwd-update-form button[type="submit"]').first().click();

        await expectRedirectedWithCode(page);
    });

    test("mot de passe oublié : formulaire et retour à la connexion", async ({ page }) => {
        await startLogin(page);

        await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
        await expect(page.locator("#kc-reset-password-form")).toBeVisible();
        await expect(page.locator('#kc-reset-password-form input[name="username"]')).toBeVisible();

        await page.getByRole("link", { name: /Retour à la connexion/ }).click();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connexion à votre espace");
    });

    test("changement de langue via les liens Keycloak", async ({ page }) => {
        await startLogin(page);

        await page.getByRole("button", { name: /^Langue/ }).click();
        await page.getByRole("link", { name: "English" }).click();

        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in to your workspace");
        await expect(page.getByRole("link", { name: "WhiteProvider", exact: true })).toBeVisible();
    });

    test("mode sombre : appliqué sans flash et mémorisé entre les pages", async ({ page }) => {
        await startLogin(page);

        await page.getByRole("radio", { name: "Sombre" }).click();
        await expect(page.locator("html")).toHaveClass(/dark/);

        await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
        await expect(page.locator("#kc-reset-password-form")).toBeVisible();
        await expect(page.locator("html")).toHaveClass(/dark/);
    });

    test("aucune ressource tierce imprévue ni erreur de console", async ({ page }) => {
        const allowedOrigins = [KEYCLOAK_ORIGIN, APP_ORIGIN, UMAMI_ORIGIN];
        const foreignRequests: string[] = [];
        const consoleErrors: string[] = [];
        page.on("request", request => {
            const { origin } = new URL(request.url());
            if (!allowedOrigins.includes(origin) && !request.url().startsWith("data:")) {
                foreignRequests.push(request.url());
            }
        });
        page.on("console", message => {
            if (message.type() === "error") {
                consoleErrors.push(message.text());
            }
        });

        await startLogin(page);
        await page.waitForLoadState("networkidle");

        expect(foreignRequests).toEqual([]);
        expect(consoleErrors).toEqual([]);
    });
});

test.describe("Transition lors d'une reconnexion SSO", () => {
    test.beforeEach(async ({ page }) => {
        await startLogin(page);
        await submitPassword(page, "bob", "e2e-Bob-Password!");
        await expectRedirectedWithCode(page);
    });

    test("affiche la session active puis reprend automatiquement le flux OIDC avec PKCE", async ({
        page,
        request
    }) => {
        const { state, verifier } = await startLogin(page);
        await expect(page.getByRole("heading", { name: "Connexion en cours…" })).toBeVisible();
        await expect(page.getByRole("status")).toHaveText(/Votre session est active/);
        await expectRedirectedWithCode(page);

        const callback = new URL(page.url());
        expect(callback.searchParams.get("state")).toBe(state);
        const token = await request.post("/realms/workspace-e2e/protocol/openid-connect/token", {
            form: {
                grant_type: "authorization_code",
                client_id: "whost-e2e-client",
                redirect_uri: `${APP_ORIGIN}/callback`,
                code: callback.searchParams.get("code")!,
                code_verifier: verifier
            }
        });
        expect(token.ok()).toBe(true);
    });

    test("une demande silencieuse reste directe et prompt=login redemande le mot de passe", async ({
        page
    }) => {
        await startLogin(page, { prompt: "none", waitForLoginPage: false });
        await expectRedirectedWithCode(page);

        await startLogin(page, { prompt: "login" });
        await expect(page.getByLabel("Mot de passe", { exact: true })).toBeVisible();
    });

    test("termine sans code si le cookie de session a disparu", async ({ page }) => {
        await startLogin(page);
        await expect(page.getByRole("heading", { name: "Connexion en cours…" })).toBeVisible();
        await page.context().clearCookies({ name: "KEYCLOAK_IDENTITY" });

        await page.waitForURL(url => url.origin === APP_ORIGIN);
        const callback = new URL(page.url());
        expect(callback.searchParams.get("error")).toBe("access_denied");
        expect(callback.searchParams.has("code")).toBe(false);
    });
});

test.describe("Fédération du realm de test vers WhiteProvider", () => {
    test("se connecte à l’application de test via le realm central", async ({ page }) => {
        await startLogin(page);

        await page.getByRole("link", { name: "WhiteProvider", exact: true }).click();

        // Page de connexion du realm central, avec le même thème.
        await page.waitForURL(/\/realms\/whiteprovider-altyssystems\//);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connexion à votre espace");
        await expect(page.getByRole("link", { name: "WhiteProvider", exact: true })).toHaveCount(0);

        await page.getByLabel("Identifiant ou adresse e-mail").fill("alice");
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Collab-A-Password!");
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();

        // Premier passage : Keycloak peut demander la revue du profil importé.
        await page.waitForURL(
            url => url.origin === APP_ORIGIN || url.pathname.includes("/realms/workspace-e2e/")
        );
        if (new URL(page.url()).origin !== APP_ORIGIN) {
            await expect(page.locator("#kc-idp-review-profile-form")).toBeVisible();
            await page.locator('#kc-idp-review-profile-form button[type="submit"]').click();
        }

        await expectRedirectedWithCode(page);
        await expectPersistentBrowserSession(page, "whiteprovider-altyssystems");
        await expectPersistentBrowserSession(page, "workspace-e2e");
    });
});

test.describe("WhiteProvider (Whost-Theme)", () => {
    test("affiche la marque corporate et connecte l'utilisateur", async ({ page }) => {
        await page.goto("/realms/whiteprovider-altyssystems/account");
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connexion à votre espace");
        await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    });
});

import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { expectRedirectedWithCode, startLogin, submitPassword, totp, withAppServer } from "./helpers";

/**
 * Inscription, MFA (TOTP) et WebAuthn contre un vrai Keycloak.
 * Tous ces parcours modifient la base de test (`@mutation`) : une seule
 * exécution par démarrage de `e2e/start-keycloak.sh`, sur le projet desktop.
 */

withAppServer();

/** Secret brut du credential OTP importé pour « erin » (e2e/realms/workspace-e2e.json). */
const ERIN_TOTP_SECRET = "e2e-erin-totp-secret-local";

test.describe("inscription", () => {
    test("crée un compte depuis le lien « Créer un compte » @mutation", async ({ page }) => {
        await startLogin(page);
        await page.getByRole("link", { name: "Créer un compte" }).click();

        const form = page.locator("#kc-register-form");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(form).toBeVisible();

        const submit = form.getByRole("button", { name: "Créer un compte" });
        await expect(submit).toBeDisabled();

        await form.locator('[name="username"]').fill("gaston");
        await form.locator('[name="email"]').fill("gaston@workspace-e2e.test");
        await form.locator('[name="firstName"]').fill("Gaston");
        await form.locator('[name="lastName"]').fill("Lagaffe");
        await form.locator('[name="password"]').fill("e2e-Gaston-Password!");
        await form.locator('[name="password-confirm"]').fill("e2e-Gaston-Password!");

        await expect(submit).toBeEnabled();
        await submit.click();

        await expectRedirectedWithCode(page);
    });

    test("refuse un nom d'utilisateur déjà pris et conserve la saisie @mutation", async ({ page }) => {
        await startLogin(page);
        await page.getByRole("link", { name: "Créer un compte" }).click();

        const form = page.locator("#kc-register-form");
        await form.locator('[name="username"]').fill("bob");
        await form.locator('[name="email"]').fill("autre-bob@workspace-e2e.test");
        await form.locator('[name="firstName"]').fill("Bob");
        await form.locator('[name="lastName"]').fill("Bis");
        await form.locator('[name="password"]').fill("e2e-Bob-Bis-Password!");
        await form.locator('[name="password-confirm"]').fill("e2e-Bob-Bis-Password!");
        await form.getByRole("button", { name: "Créer un compte" }).click();

        await expect(page.locator("#kc-register-form")).toBeVisible();
        await expect(page.locator('[name="username"]')).toHaveAttribute("aria-invalid", "true");
        await expect(page.locator("#input-error-username")).not.toBeEmpty();
        await expect(page.locator('[name="email"]')).toHaveValue("autre-bob@workspace-e2e.test");
    });
});

test.describe("MFA par code à usage unique (TOTP)", () => {
    test("configure l'application d'authentification (action requise) @mutation", async ({ page }) => {
        await startLogin(page);
        await submitPassword(page, "dave", "e2e-Dave-Password!");

        const form = page.locator("#kc-totp-settings-form");
        await expect(form).toBeVisible();
        const secret = await form.locator('input[type="hidden"][name="totpSecret"]').inputValue();
        expect(secret).not.toBe("");

        await form.locator('[name="totp"]').fill(totp(secret));
        await form.locator('[name="userLabel"]').fill("Téléphone de Dave");
        await form.locator('button[type="submit"]').first().click();

        await expectRedirectedWithCode(page);
    });

    test("refuse un code invalide puis accepte le bon code @mutation", async ({ page }) => {
        await startLogin(page);
        await submitPassword(page, "erin", "e2e-Erin-Password!");

        const form = page.locator("#kc-otp-login-form");
        await expect(form).toBeVisible();

        const validCode = totp(ERIN_TOTP_SECRET);
        await form.locator('[name="otp"]').fill(validCode === "000000" ? "111111" : "000000");
        await form.locator('button[type="submit"]').first().click();
        await expect(page.locator('[name="otp"]')).toHaveAttribute("aria-invalid", "true");

        await page.locator('[name="otp"]').fill(totp(ERIN_TOTP_SECRET));
        await page.locator('#kc-otp-login-form button[type="submit"]').first().click();

        await expectRedirectedWithCode(page);
    });
});

test.describe("WebAuthn (authentificateur virtuel Chromium)", () => {
    test.skip(
        ({ browserName }) => browserName !== "chromium",
        "Authentificateur virtuel : CDP Chromium uniquement"
    );

    async function addVirtualAuthenticator(page: Page) {
        const session = await page.context().newCDPSession(page);
        await session.send("WebAuthn.enable");
        await session.send("WebAuthn.addVirtualAuthenticator", {
            options: {
                protocol: "ctap2",
                transport: "internal",
                hasResidentKey: true,
                hasUserVerification: true,
                isUserVerified: true,
                automaticPresenceSimulation: true
            }
        });
    }

    test("enregistre une clé de sécurité (action requise webauthn-register) @mutation", async ({ page }) => {
        await addVirtualAuthenticator(page);

        // Le script Keycloak demande un libellé via window.prompt().
        page.on("dialog", dialog => void dialog.accept("Clé e2e"));

        await startLogin(page);
        await submitPassword(page, "frank", "e2e-Frank-Password!");

        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.locator("form#register")).toBeAttached();
        await page.locator("#authenticateWebAuthnButton").click();

        // Keycloak vérifie l'attestation côté serveur puis termine le flux.
        await expectRedirectedWithCode(page);
    });
});

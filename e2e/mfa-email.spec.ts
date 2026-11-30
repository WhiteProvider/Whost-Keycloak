import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
    expectRedirectedWithCode,
    KEYCLOAK_ORIGIN,
    startLogin,
    submitPassword,
    totp,
    withAppServer
} from "./helpers";
import { mimePart, withSmtpSink, type CapturedMail } from "./smtp";

/**
 * Double authentification par code e-mail (extension `keycloak-extensions/email-code`), passkeys,
 * « Se souvenir de moi » et API d'administration, contre un vrai Keycloak
 * (realms `e2e/realms/mfa-email.json` et `e2e/realms/whiteprovider-altyssystems.json`).
 */

withAppServer();
const smtp = withSmtpSink();

const REALM = "mfa-email-e2e";
const HUGO_TOTP_SECRET = "e2e-hugo-totp-secret-local";

function codeFrom(mail: CapturedMail): string {
    const text = mimePart(mail.raw, "text/plain") ?? "";
    const code = /^\s*(\d{6})\s*$/m.exec(text)?.[1];
    expect(code, "code à 6 chiffres dans l'e-mail").toBeDefined();
    return code!;
}

async function loginUntilEmailCode(page: Page, username: string, password: string, email: string) {
    const mail = await smtp.nextMailTo(email, async () => {
        await startLogin(page, { realm: REALM });
        await submitPassword(page, username, password);
        await expect(page.locator("#kc-email-code-form")).toBeVisible();
    });
    return codeFrom(mail);
}

async function submitEmailCode(page: Page, code: string) {
    await page.locator('#kc-email-code-form input[name="emailCode"]').fill(code);
    await page
        .locator("#kc-email-code-form")
        .getByRole("button", { name: "Se connecter", exact: true })
        .click();
}

test.describe("second facteur par code e-mail", () => {
    test("compte sans OTP : code envoyé, code faux refusé, bon code accepté", async ({ page }) => {
        const mail = await smtp.nextMailTo("gina@whiteprovider.test", async () => {
            await startLogin(page, { realm: REALM });
            await submitPassword(page, "gina", "e2e-Gina-Password!");
        });

        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vérification par e-mail");
        await expect(page.getByText("g•••a@whiteprovider.test", { exact: false })).toBeVisible();

        const html = mimePart(mail.raw, "text/html") ?? "";
        const code = codeFrom(mail);
        expect(html).toContain(code);
        expect(html).toContain("WhiteProvider &amp; Altys Systems");
        expect(html).toContain(">Votre code de connexion</h1>");
        expect(html).toContain('class="whost-code"');
        expect(html).toContain("background-color:#F7F7F4");

        await submitEmailCode(page, code === "000000" ? "111111" : "000000");
        await expect(page.locator('input[name="emailCode"]')).toHaveAttribute("aria-invalid", "true");
        await expect(page.locator("#input-error-email-code")).toHaveText("Code incorrect.");

        await submitEmailCode(page, code);
        await expectRedirectedWithCode(page);
    });

    test("renvoi : délai respecté, nouveau code envoyé, l'ancien n'est plus accepté", async ({ page }) => {
        const firstCode = await loginUntilEmailCode(
            page,
            "gina",
            "e2e-Gina-Password!",
            "gina@whiteprovider.test"
        );

        await page.getByRole("button", { name: "Renvoyer un code" }).click();
        await expect(
            page.getByText(/Patientez \d+ secondes avant de demander un nouveau code/)
        ).toBeVisible();

        await page.waitForTimeout(3_500);
        const mail = await smtp.nextMailTo("gina@whiteprovider.test", async () => {
            await page.getByRole("button", { name: "Renvoyer un code" }).click();
            await expect(page.getByText("Un nouveau code vient de vous être envoyé.")).toBeVisible();
        });
        const secondCode = codeFrom(mail);

        if (secondCode !== firstCode) {
            await submitEmailCode(page, firstCode);
            await expect(page.locator("#input-error-email-code")).toHaveText("Code incorrect.");
        }
        await submitEmailCode(page, secondCode);
        await expectRedirectedWithCode(page);
    });

    test("compte avec application OTP : l'OTP est demandé, jamais le code e-mail", async ({ page }) => {
        await startLogin(page, { realm: REALM });
        await submitPassword(page, "hugo", "e2e-Hugo-Password!");

        await expect(page.locator("#kc-otp-login-form")).toBeVisible();
        await expect(page.locator("#try-another-way")).toHaveCount(0);

        await page.locator('[name="otp"]').fill(totp(HUGO_TOTP_SECRET));
        await page.locator('#kc-otp-login-form button[type="submit"]').first().click();
        await expectRedirectedWithCode(page);
    });

    test("compte sans adresse e-mail : pas de code, le profil demande l'adresse", async ({ page }) => {
        await startLogin(page, { realm: REALM });
        await submitPassword(page, "ines", "e2e-Ines-Password!");

        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Complétez votre profil");
        await expect(page.locator("#kc-email-code-form")).toHaveCount(0);
    });
});

test.describe("passkeys (authentificateur virtuel Chromium)", () => {
    test.skip(
        ({ browserName }) => browserName !== "chromium",
        "Authentificateur virtuel : CDP Chromium uniquement"
    );

    test("enregistre une passkey, puis se connecte avec elle sans mot de passe ni code @mutation", async ({
        page
    }) => {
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
        page.on("dialog", dialog => void dialog.accept("Passkey e2e"));

        const code = await loginUntilEmailCode(page, "paul", "e2e-Paul-Password!", "paul@whiteprovider.test");
        await submitEmailCode(page, code);

        await expect(page.locator("form#register")).toBeAttached();
        await page.locator("#authenticateWebAuthnButton").click();
        await expectRedirectedWithCode(page);

        await page.context().clearCookies();
        const mailsBefore = smtp.countTo("paul@whiteprovider.test");
        // Chromium peut terminer la connexion automatiquement avant l'affichage du formulaire.
        await startLogin(page, { realm: REALM, waitForLoginPage: false });
        const passkey = page.getByRole("button", { name: "Se connecter avec une clé d'accès" });
        const callback = page.getByText("callback", { exact: true });
        await expect(passkey.or(callback).first()).toBeVisible();
        if (await passkey.isVisible()) {
            await passkey.click({ timeout: 3_000 }).catch(() => undefined);
        }

        await expectRedirectedWithCode(page);
        expect(smtp.countTo("paul@whiteprovider.test")).toBe(mailsBefore);
    });
});

test.describe("Se souvenir de moi", () => {
    const realm = "whiteprovider-altyssystems";

    async function login(page: Page, rememberMe: boolean) {
        await page.goto(`/realms/${realm}/account/`);
        await page.getByLabel("Identifiant ou adresse e-mail").fill("alice");
        await page.getByLabel("Mot de passe", { exact: true }).fill("e2e-Collab-A-Password!");
        if (rememberMe) {
            await page.getByLabel("Se souvenir de moi").check();
        }
        await page.getByRole("button", { name: "Se connecter", exact: true }).click();
        await page.waitForURL(url => url.pathname.startsWith(`/realms/${realm}/account`));
        const cookies = await page.context().cookies(KEYCLOAK_ORIGIN + `/realms/${realm}/`);
        return { identity: cookies.find(cookie => cookie.name === "KEYCLOAK_IDENTITY"), cookies };
    }

    test("coché : session conservée 30 jours, même après fermeture du navigateur", async ({ page }) => {
        const { identity, cookies } = await login(page, true);

        expect(identity).toBeDefined();
        const days = (identity!.expires - Date.now() / 1000) / 86_400;
        expect(days).toBeGreaterThan(29);
        expect(days).toBeLessThanOrEqual(30.01);
        expect(cookies.some(cookie => cookie.name === "KEYCLOAK_REMEMBER_ME")).toBe(true);
    });

    test("non coché : cookie de session, fermé avec le navigateur", async ({ page }) => {
        const { identity } = await login(page, false);

        expect(identity).toBeDefined();
        expect(identity!.expires).toBe(-1);
    });
});

test.describe("API REST d'administration (compte de service)", () => {
    const realm = "whiteprovider-altyssystems";

    test("jeton client_credentials : lecture des utilisateurs, rien d'autre", async ({ request }) => {
        const tokenResponse = await request.post(`/realms/${realm}/protocol/openid-connect/token`, {
            form: {
                grant_type: "client_credentials",
                client_id: "e2e-admin-api",
                client_secret: "e2e-local-admin-api-secret",
                scope: "kc-admin-api"
            }
        });
        expect(tokenResponse.status()).toBe(200);
        const { access_token: accessToken } = (await tokenResponse.json()) as { access_token: string };
        const headers = { Authorization: `Bearer ${accessToken}` };

        const users = await request.get(`/admin/realms/${realm}/users?username=alice&exact=true`, {
            headers
        });
        expect(users.status()).toBe(200);
        expect(await users.json()).toEqual([expect.objectContaining({ email: "alice@whiteprovider.test" })]);

        expect((await request.get(`/admin/realms/${realm}/clients`, { headers })).status()).toBe(403);
        expect((await request.get("/admin/realms/master/users", { headers })).status()).toBe(403);
    });
});

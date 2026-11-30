import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { openAccount, requestPasswordReset, submitPassword } from "./helpers";
import { mimePart, withSmtpSink } from "./smtp";

/**
 * Mot de passe oublié, politique de mot de passe et alertes de sécurité par e-mail
 * (realm `e2e/realms/whiteprovider-altyssystems.json`, écouteur d'événements `email`).
 */

const smtp = withSmtpSink();

const REALM = "whiteprovider-altyssystems";

async function submitNewPassword(page: Page, password: string) {
    await page.getByLabel("Nouveau mot de passe").fill(password);
    await page.getByLabel("Confirmation du mot de passe").fill(password);
    await page.getByRole("button", { name: "Valider" }).click();
}

test.describe("mot de passe oublié", () => {
    test("lien reçu par e-mail, politique appliquée, alerte après le changement @mutation", async ({
        page
    }) => {
        const resetMail = await smtp.nextMailTo("remi@whiteprovider.test", () =>
            requestPasswordReset(page, REALM, "remi")
        );
        const link = /https?:\/\/\S+\/login-actions\/action-token\?key=\S+/.exec(
            mimePart(resetMail.raw, "text/plain") ?? ""
        )?.[0];
        expect(link, "lien de réinitialisation dans l'e-mail").toBeDefined();

        await page.goto(link!);
        await expect(page.locator("#kc-passwd-update-form")).toBeVisible();

        await submitNewPassword(page, "Court-1!");
        await expect(
            page.getByText("Mot de passe invalide : longueur minimale requise de 12.")
        ).toBeVisible();

        await submitNewPassword(page, "remi-est-mon-nom-2026");
        await expect(
            page.getByText("Mot de passe invalide : ne doit pas contenir le nom d'utilisateur.")
        ).toBeVisible();

        await submitNewPassword(page, "e2e-Collab-R-Password!");
        await expect(page.getByText(/ne doit pas être égal aux 3 derniers mots de passe/)).toBeVisible();

        const alert = await smtp.nextMailTo("remi@whiteprovider.test", async () => {
            await submitNewPassword(page, "Nouveau-mot-de-passe-2026");
            await page.waitForURL(url => url.pathname.startsWith(`/realms/${REALM}/account`));
        });
        const html = mimePart(alert.raw, "text/html") ?? "";
        expect(html).toContain("WhiteProvider &amp; Altys Systems");
        expect(html).toMatch(/mot de passe/i);

        await page.context().clearCookies();
        await openAccount(page, REALM, "remi", "Nouveau-mot-de-passe-2026");
    });
});

test.describe("alertes de sécurité", () => {
    test("un échec de connexion n'envoie pas d'e-mail (LOGIN_ERROR exclu)", async ({ page }) => {
        const before = smtp.countTo("alice@whiteprovider.test");

        await page.goto(`/realms/${REALM}/account/`);
        await submitPassword(page, "alice", "mauvais-mot-de-passe");
        await expect(page.locator("#input-error")).toBeVisible();

        await page.waitForTimeout(2_000);
        expect(smtp.countTo("alice@whiteprovider.test")).toBe(before);
    });
});

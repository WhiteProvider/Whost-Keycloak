import { expect, test } from "./fixtures";
import { openAccount, requestPasswordReset } from "./helpers";
import { mimePart, withSmtpSink } from "./smtp";

/**
 * Espace compte (Single-Page, PatternFly) et e-mails habillés par marque,
 * contre un vrai Keycloak (realms de `e2e/realms/`, SMTP de test local).
 */

const smtp = withSmtpSink();

test.describe("espace compte", () => {
    test("NEXORA : logo, couleurs, police et données du compte", async ({ page }) => {
        await openAccount(page, "nexora", "bob", "e2e-Bob-Password!");

        await expect(page.getByRole("img", { name: "NEXORA" })).toBeVisible();
        await expect(page.locator("#email")).toHaveValue("bob@nexora.test");

        const primaryButton = page.locator(".pf-v5-c-button.pf-m-primary").first();
        await expect(primaryButton).toBeVisible();
        await expect(primaryButton).toHaveCSS("background-color", "rgb(55, 48, 163)");
        await expect(primaryButton).toHaveCSS("color", "rgb(255, 255, 255)");
        await expect(page.locator("body")).toHaveCSS("font-family", /Inter Variable/);
    });

    test("NEXORA : couleurs de la marque en mode sombre", async ({ page }) => {
        await page.emulateMedia({ colorScheme: "dark" });
        await openAccount(page, "nexora", "bob", "e2e-Bob-Password!");

        await expect(page.locator("html")).toHaveClass(/pf-v5-theme-dark/);
        const primaryButton = page.locator(".pf-v5-c-button.pf-m-primary").first();
        await expect(primaryButton).toHaveCSS("background-color", "rgb(165, 180, 252)");
        await expect(primaryButton).toHaveCSS("color", "rgb(11, 11, 26)");
    });

    test("NEXORA : accès à la page « Connexion » depuis la navigation", async ({ page, isMobile }) => {
        await openAccount(page, "nexora", "bob", "e2e-Bob-Password!");

        const navigation = page.getByRole("button", { name: "Navigation", exact: true });
        await expect(navigation).toHaveAttribute("aria-expanded", String(!isMobile));
        if (isMobile) {
            await navigation.click();
        }
        const sidebar = page.getByRole("navigation", { name: "Navigation", exact: true });
        await sidebar.getByRole("button", { name: "Sécurité du compte" }).click();
        await sidebar.getByRole("link", { name: "Connexion", exact: true }).click();
        await expect(page).toHaveURL(/\/account-security\/signing-in$/);
        await expect(navigation).toHaveAttribute("aria-expanded", String(!isMobile));
        await expect(page.locator('[data-testid="password/credential-list"]')).toBeVisible();
        await expect(page.locator('[data-testid="otp/title"]')).toBeVisible();
    });

    test("WhiteProvider : ressources du thème servies par Keycloak", async ({ page }) => {
        await openAccount(page, "whiteprovider-altyssystems", "alice", "e2e-Collab-A-Password!");
        const logo = page.getByRole("img", { name: "WhiteProvider" });
        await expect(logo).toBeVisible();

        const origin = new URL(page.url()).origin;
        const externalRequests: string[] = [];
        page.on("request", request => {
            const url = new URL(request.url());
            if (["https:", "http:"].includes(url.protocol) && url.origin !== origin) {
                externalRequests.push(url.origin);
            }
        });
        await page.reload();
        await expect(logo).toBeVisible();
        await expect(page.locator(".pf-v5-c-button.pf-m-primary").first()).toHaveCSS(
            "background-color",
            "rgb(10, 10, 11)"
        );
        await page.evaluate(() => document.fonts.ready);
        expect(externalRequests).toEqual([]);
    });
});

test.describe("e-mails", () => {
    test("NEXORA : e-mail de réinitialisation aux couleurs de la marque", async ({ page }) => {
        const mail = await smtp.nextMailTo("bob@nexora.test", () =>
            requestPasswordReset(page, "nexora", "bob")
        );

        const html = mimePart(mail.raw, "text/html");
        expect(html).toBeDefined();
        expect(html).toContain(">NEXORA</span>");
        expect(html).toContain("background-color:#3730a3");
        expect(html).toContain("Cet e-mail a été envoyé automatiquement par NEXORA.");
        expect(html).toMatch(/href="http[^"]+\/realms\/nexora\/login-actions\/action-token\?key=/);

        const text = mimePart(mail.raw, "text/plain");
        expect(text).toMatch(/\/realms\/nexora\/login-actions\/action-token\?key=/);
    });

    test("WhiteProvider : e-mail de réinitialisation aux couleurs de la marque", async ({ page }) => {
        const mail = await smtp.nextMailTo("alice@whiteprovider.test", () =>
            requestPasswordReset(page, "whiteprovider-altyssystems", "alice")
        );

        const html = mimePart(mail.raw, "text/html");
        expect(html).toContain(">WhiteProvider &amp; Altys Systems</span>");
        expect(html).toContain("Plus d'informations : www.whiteprovider.pf · www.altyssystems.net");
        expect(html).toContain("Support : support@whiteprovider.pf · support@altyssystems.net");
        expect(html).toContain("background-color:#0a0a0b");
    });
});

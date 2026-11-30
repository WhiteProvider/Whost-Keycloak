import { expect, test } from "./fixtures";
import { openAccount, requestPasswordReset } from "./helpers";
import { mimePart, withSmtpSink } from "./smtp";

/**
 * Espace compte (Single-Page, PatternFly) et e-mails habillés par marque,
 * contre un vrai Keycloak (realms de `e2e/realms/`, SMTP de test local).
 */

const smtp = withSmtpSink();

test.describe("espace compte", () => {
    test("Espace de test : logo, couleurs, police et données du compte", async ({ page }) => {
        await openAccount(page, "workspace-e2e", "bob", "e2e-Bob-Password!");

        await expect(page.getByRole("img", { name: "WhiteProvider" })).toBeVisible();
        await expect(page.locator("#email")).toHaveValue("bob@workspace-e2e.test");

        const primaryButton = page.locator(".pf-v5-c-button.pf-m-primary").first();
        await expect(primaryButton).toBeVisible();
        await expect(primaryButton).toHaveCSS("background-color", "rgb(10, 10, 11)");
        await expect(primaryButton).toHaveCSS("color", "rgb(255, 255, 255)");
        await expect(page.locator("body")).toHaveCSS("font-family", /Inter Variable/);
    });

    test("Espace de test : couleurs de la marque en mode sombre", async ({ page }) => {
        await page.emulateMedia({ colorScheme: "dark" });
        await openAccount(page, "workspace-e2e", "bob", "e2e-Bob-Password!");

        await expect(page.locator("html")).toHaveClass(/pf-v5-theme-dark/);
        const primaryButton = page.locator(".pf-v5-c-button.pf-m-primary").first();
        await expect(primaryButton).toHaveCSS("background-color", "rgb(250, 250, 250)");
        await expect(primaryButton).toHaveCSS("color", "rgb(10, 10, 11)");
    });

    test("Espace de test : accès à la page « Connexion » depuis la navigation", async ({
        page,
        isMobile
    }) => {
        await openAccount(page, "workspace-e2e", "bob", "e2e-Bob-Password!");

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
        await page.getByTestId("options-toggle").click();
        await expect(page.getByRole("menuitem", { name: "Besoin d’aide ?" })).toHaveAttribute(
            "href",
            "https://assistance.whost.app/"
        );
    });
});

test.describe("e-mails", () => {
    test("e-mail de réinitialisation avec le gabarit Whost et le lien natif", async ({ page }) => {
        const mail = await smtp.nextMailTo("bob@workspace-e2e.test", () =>
            requestPasswordReset(page, "workspace-e2e", "bob")
        );

        const html = mimePart(mail.raw, "text/html");
        expect(html).toBeDefined();
        expect(html).toContain(">WhiteProvider &amp; Altys Systems</span>");
        expect(html).not.toMatch(/>\s*Whost\s*</i);
        expect(html).toContain(">Réinitialiser le mot de passe</h1>");
        expect(html).toContain("background-color:#C8943F");
        expect(html).toContain("background-color:#111111");
        expect(html).toContain('href="https://assistance.whost.app/"');
        expect(html).toMatch(/href="http[^"]+\/realms\/workspace-e2e\/login-actions\/action-token\?key=/);

        const text = mimePart(mail.raw, "text/plain");
        expect(text).toMatch(/\/realms\/workspace-e2e\/login-actions\/action-token\?key=/);

        const origin = new URL(page.url()).origin;
        await page.setContent(html!);
        const logos = page.locator("img");
        await expect(logos).toHaveCount(2);
        await expect(logos.nth(0)).toHaveAttribute(
            "src",
            new RegExp(`^${origin}/resources/[^/]+/email/Whost-Theme/img/whiteprovider/logo\\.png$`)
        );
        await expect(logos.nth(1)).toHaveAttribute(
            "src",
            new RegExp(`^${origin}/resources/[^/]+/email/Whost-Theme/img/altys/logo\\.png$`)
        );
        await expect
            .poll(() =>
                logos.evaluateAll(images => images.map(image => (image as HTMLImageElement).naturalWidth))
            )
            .toEqual([215, 178]);
    });

    test("WhiteProvider : e-mail de réinitialisation aux couleurs de la marque", async ({ page }) => {
        const mail = await smtp.nextMailTo("alice@whiteprovider.test", () =>
            requestPasswordReset(page, "whiteprovider-altyssystems", "alice")
        );

        const html = mimePart(mail.raw, "text/html");
        expect(html).toContain(">WhiteProvider &amp; Altys Systems</span>");
        expect(html).toContain('href="https://www.whiteprovider.pf/"');
        expect(html).toContain('href="https://www.altyssystems.net/"');
        expect(html).toContain('href="mailto:support@whiteprovider.pf"');
        expect(html).toContain('href="mailto:support@altyssystems.net"');
    });
});

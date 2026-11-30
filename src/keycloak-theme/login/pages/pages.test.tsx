import { screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { themeNames } from "../../kc.gen";
import { messagesPerFieldMock, PREVIEW_PAGES } from "../mocks";
import { captureSubmissions, renderPage } from "@/test/renderKcPage";

function formOf(container: HTMLElement, selector: string) {
    const form = container.querySelector<HTMLFormElement>(selector);
    expect(form, `formulaire ${selector}`).not.toBeNull();
    return form!;
}

describe("contrats des formulaires Keycloak", () => {
    it("login-reset-password.ftl : identifiant et retour à la connexion", async () => {
        const { container, kcContext } = await renderPage({ pageId: "login-reset-password.ftl" });
        const form = formOf(container, "#kc-reset-password-form");

        expect(form).toHaveAttribute("action", kcContext.url.loginAction);
        expect(form.querySelector('input[name="username"]')).not.toBeNull();
        expect(screen.getByRole("link", { name: /Retour à la connexion/ })).toHaveAttribute(
            "href",
            kcContext.url.loginUrl
        );
    });

    it("login-update-password.ftl : nouveaux mots de passe, déconnexion des sessions et annulation", async () => {
        const { container } = await renderPage({
            pageId: "login-update-password.ftl",
            scenario: "app-initiated"
        });
        const form = formOf(container, "#kc-passwd-update-form");

        expect(form.querySelector('input[name="password-new"][type="password"]')).not.toBeNull();
        expect(form.querySelector('input[name="password-confirm"][type="password"]')).not.toBeNull();
        expect(form.querySelector('input[name="logout-sessions"][value="on"]')).not.toBeNull();
        const cancel = form.querySelector('button[name="cancel-aia"]');
        expect(cancel).toHaveAttribute("formnovalidate");
    });

    it("login-update-password.ftl : erreurs de politique de mot de passe affichées sur les champs", async () => {
        await renderPage({ pageId: "login-update-password.ftl", scenario: "error" });

        expect(
            screen.getByText("Mot de passe invalide : longueur minimale de 12 caractères.")
        ).toBeInTheDocument();
        expect(screen.getByText("Les mots de passe ne correspondent pas.")).toBeInTheDocument();
    });

    it("login-otp.ftl : choix de l'appareil et code à usage unique", async () => {
        const { container, user } = await renderPage({ pageId: "login-otp.ftl" });
        const form = formOf(container, "#kc-otp-login-form");
        const capture = captureSubmissions();

        expect(form.querySelectorAll('input[type="radio"][name="selectedCredentialId"]')).toHaveLength(2);
        await user.click(screen.getByRole("radio", { name: /label2/ }));
        await user.type(form.querySelector<HTMLInputElement>('input[name="otp"]')!, "123456");
        await user.click(screen.getByRole("button", { name: "Se connecter" }));
        capture.stop();

        const data = new FormData(form, capture.submissions[0].submitter);
        expect(data.get("otp")).toBe("123456");
        expect(data.get("selectedCredentialId")).toBe("id2");
        expect(data.get("login")).toBe("Se connecter");
    });

    it("wp-login-email-code.ftl : code saisi et renvoi dans deux formulaires distincts", async () => {
        const { container, kcContext, user } = await renderPage({ pageId: "wp-login-email-code.ftl" });
        const form = formOf(container, "#kc-email-code-form");
        const resendForm = formOf(container, "#kc-email-code-resend-form");

        expect(screen.getByText(/m•••e@example\.test/)).toBeInTheDocument();
        expect(form).toHaveAttribute("action", kcContext.url.loginAction);
        expect(resendForm).toHaveAttribute("action", kcContext.url.loginAction);
        expect(form.querySelector('input[name="resend"]')).toBeNull();
        expect(resendForm.querySelector('input[name="resend"]')).toHaveValue("on");

        const capture = captureSubmissions();
        await user.type(form.querySelector<HTMLInputElement>('input[name="emailCode"]')!, "123456");
        await user.click(screen.getByRole("button", { name: "Se connecter" }));
        capture.stop();

        const data = new FormData(form, capture.submissions[0].submitter);
        expect(data.get("emailCode")).toBe("123456");
        expect(data.has("resend")).toBe(false);
    });

    it("wp-login-email-code.ftl : erreur du serveur sur le champ", async () => {
        const { container } = await renderPage({ pageId: "wp-login-email-code.ftl", scenario: "error" });

        expect(container.querySelector('input[name="emailCode"]')).toHaveAttribute("aria-invalid", "true");
        expect(container.querySelector("#input-error-email-code")).toHaveTextContent("Code incorrect.");
    });

    it("login-config-totp.ftl : secret caché, code, nom d'appareil et annulation sans validation native", async () => {
        const { container, kcContext } = await renderPage({
            pageId: "login-config-totp.ftl",
            scenario: "app-initiated"
        });
        const form = formOf(container, "#kc-totp-settings-form");

        expect(form.querySelector('input[name="totpSecret"]')).toHaveValue(kcContext.totp.totpSecret);
        expect(form.querySelector('input[name="totp"]')).not.toBeNull();
        expect(form.querySelector('input[name="userLabel"]')).not.toBeNull();
        expect(form.querySelector('input[name="totp"]')).not.toHaveAttribute("required");
        expect(form.querySelector("#saveTOTPBtn")).not.toBeNull();
        expect(form.querySelector('#cancelTOTPBtn[name="cancel-aia"]')).toHaveAttribute("formnovalidate");
    });

    it("select-authenticator.ftl : chaque méthode envoie son identifiant d'exécution", async () => {
        const { container, user } = await renderPage({ pageId: "select-authenticator.ftl" });
        const form = formOf(container, "#kc-select-credential-form");
        const buttons = form.querySelectorAll<HTMLButtonElement>('button[name="authenticationExecution"]');
        const capture = captureSubmissions();

        expect(buttons).toHaveLength(2);
        await user.click(buttons[1]);
        capture.stop();

        const data = new FormData(form, capture.submissions[0].submitter);
        expect(data.get("authenticationExecution")).toBe("5ed881b1-84cd-4e9b-b4d9-f329ea61a58c");
    });

    it("logout-confirm.ftl : code de session et confirmation", async () => {
        const { container, kcContext } = await renderPage({ pageId: "logout-confirm.ftl" });
        const form = container.querySelector<HTMLFormElement>("#kc-logout-confirm form")!;

        expect(form).toHaveAttribute("action", kcContext.url.logoutConfirmAction);
        expect(form.querySelector('input[name="session_code"]')).toHaveValue("123");
        expect(form.querySelector('#kc-logout[name="confirmLogout"]')).toHaveAttribute("value");
    });

    it("login-idp-link-confirm.ftl : la liaison de compte reste une action explicite", async () => {
        const { container } = await renderPage({ pageId: "login-idp-link-confirm.ftl" });
        const form = formOf(container, "#kc-register-form");

        expect(form.querySelector('button[name="submitAction"][value="linkAccount"]')).not.toBeNull();
        expect(form.querySelector('button[name="submitAction"][value="updateProfile"]')).not.toBeNull();
        expect(screen.getByText(/jamais effectuée automatiquement/)).toBeInTheDocument();
    });

    it("terms.ftl : accepter ou refuser", async () => {
        const { container } = await renderPage({ pageId: "terms.ftl" });

        expect(container.querySelector('button[name="accept"]')).not.toBeNull();
        expect(container.querySelector('button[name="cancel"]')).not.toBeNull();
    });

    it("webauthn-register.ftl : champs cachés attendus par le script d'enregistrement", async () => {
        const { container } = await renderPage({ pageId: "webauthn-register.ftl" });
        const form = formOf(container, "form#register");

        for (const name of [
            "clientDataJSON",
            "attestationObject",
            "publicKeyCredentialId",
            "authenticatorLabel",
            "transports",
            "authenticatorAttachment",
            "error"
        ]) {
            expect(form.querySelector(`input[type="hidden"][name="${name}"]`), name).not.toBeNull();
        }
        expect(container.querySelector("#authenticateWebAuthnButton")).not.toBeNull();
    });

    it("webauthn-authenticate.ftl : bouton et formulaires du script d'authentification", async () => {
        const { container } = await renderPage({ pageId: "webauthn-authenticate.ftl" });

        expect(container.querySelector("#authenticateWebAuthnButton")).not.toBeNull();
        expect(container.querySelector("form#webauth")).not.toBeNull();
    });

    it("login-page-expired.ftl : liens de redémarrage et de poursuite fournis par Keycloak", async () => {
        const { kcContext } = await renderPage({ pageId: "login-page-expired.ftl" });

        expect(screen.getByRole("link", { name: /Recommencer la connexion/ })).toHaveAttribute(
            "href",
            kcContext.url.loginRestartFlowUrl
        );
    });

    it("register.ftl : formulaire User Profile complet envoyé à registrationAction", async () => {
        const { container, kcContext } = await renderPage({ pageId: "register.ftl" });
        const form = formOf(container, "#kc-register-form");

        expect(form).toHaveAttribute("action", kcContext.url.registrationAction);
        expect(form).toHaveAttribute("method", "post");
        for (const name of ["username", "email", "firstName", "lastName", "password", "password-confirm"]) {
            expect(form.querySelector(`[name="${name}"]`), name).not.toBeNull();
        }
        expect(container.querySelector("#kc-content")).not.toHaveClass("wp-fallback");
        expect(screen.getByRole("link", { name: /Retour à la connexion/ })).toHaveAttribute(
            "href",
            kcContext.url.loginUrl
        );
    });

    it("register.ftl : bouton bloqué tant que le formulaire est incomplet, puis soumission native", async () => {
        const { container, user } = await renderPage({ pageId: "register.ftl" });
        const form = formOf(container, "#kc-register-form");
        const submit = screen.getByRole("button", { name: "Créer un compte" });

        expect(submit).toBeDisabled();

        await user.type(form.querySelector<HTMLInputElement>('[name="username"]')!, "jdupont");
        await user.type(form.querySelector<HTMLInputElement>('[name="email"]')!, "j.dupont@gmail.com");
        await user.type(form.querySelector<HTMLInputElement>('[name="firstName"]')!, "Jean");
        await user.type(form.querySelector<HTMLInputElement>('[name="lastName"]')!, "Dupont");
        await user.type(form.querySelector<HTMLInputElement>('[name="password"]')!, "Un-mot-de-passe-1");
        await user.type(
            form.querySelector<HTMLInputElement>('[name="password-confirm"]')!,
            "Un-mot-de-passe-1"
        );

        expect(submit).toBeEnabled();

        const capture = captureSubmissions();
        await user.click(submit);
        capture.stop();

        expect(capture.submissions).toHaveLength(1);
        expect(capture.submissions[0].wasPrevented).toBe(false);
        const data = new FormData(form);
        expect(data.get("username")).toBe("jdupont");
        expect(data.get("password-confirm")).toBe("Un-mot-de-passe-1");
    });

    it("register.ftl : conditions d'utilisation à accepter (termsAccepted) et erreur serveur", async () => {
        const { container } = await renderPage({
            pageId: "register.ftl",
            overrides: {
                termsAcceptanceRequired: true,
                messagesPerField: messagesPerFieldMock({
                    termsAccepted: "Vous devez accepter les conditions."
                })
            }
        });
        const checkbox = container.querySelector<HTMLInputElement>(
            'input[type="checkbox"][name="termsAccepted"]'
        );

        expect(checkbox).not.toBeNull();
        expect(checkbox).not.toBeChecked();
        expect(checkbox).toHaveAttribute("aria-invalid", "true");
        expect(checkbox).toHaveAttribute("aria-describedby", "input-error-terms-accepted");
        expect(container.querySelector("#input-error-terms-accepted")).toHaveTextContent(
            "Vous devez accepter les conditions."
        );
        expect(container.querySelector("#kc-registration-terms-text")).not.toBeNull();
        expect(screen.getByRole("button", { name: "Créer un compte" })).toBeDisabled();
    });

    it("login-passkeys-conditional-authenticate.ftl : formulaires et bouton pilotés par le script Keycloak", async () => {
        const { container, kcContext } = await renderPage({
            pageId: "login-passkeys-conditional-authenticate.ftl"
        });
        const loginForm = formOf(container, "form#kc-form-login");
        const username = loginForm.querySelector<HTMLInputElement>('input[name="username"]');

        expect(container.querySelector("form#webauth")).toHaveAttribute("action", kcContext.url.loginAction);
        expect(loginForm).toHaveAttribute("action", kcContext.url.loginAction);
        expect(loginForm.style.display).toBe("none");
        expect(username).toHaveAttribute("autocomplete", "username webauthn");
        expect(container.querySelector("#kc-form-passkey-button")).toHaveStyle({ display: "none" });
        expect(container.querySelector("#authenticateWebAuthnButton")).not.toBeNull();
    });
});

describe("rendu de toutes les pages", () => {
    for (const themeName of themeNames) {
        for (const { pageId } of PREVIEW_PAGES) {
            it(`${themeName} — ${pageId}`, async () => {
                const { container } = await renderPage({ pageId, themeName });

                expect(screen.getByRole("heading", { level: 1 })).not.toBeEmptyDOMElement();
                expect(container.querySelector("#wp-main")).not.toBeNull();
                expect(document.documentElement.style.getPropertyValue("--brand-primary-light")).not.toBe("");
            });
        }
    }

    for (const { pageId } of PREVIEW_PAGES) {
        it(`anglais — ${pageId}`, async () => {
            await renderPage({ pageId, languageTag: "en" });

            expect(screen.getByRole("heading", { level: 1 })).not.toBeEmptyDOMElement();
        });
    }
});

describe("accessibilité (axe-core)", () => {
    const pagesToAudit = [
        { pageId: "login.ftl", scenario: "default" },
        { pageId: "login.ftl", scenario: "error" },
        { pageId: "login.ftl", scenario: "sso" },
        { pageId: "login-reset-password.ftl", scenario: "default" },
        { pageId: "login-update-password.ftl", scenario: "error" },
        { pageId: "login-config-totp.ftl", scenario: "default" },
        { pageId: "login-otp.ftl", scenario: "error" },
        { pageId: "wp-login-email-code.ftl", scenario: "error" },
        { pageId: "select-authenticator.ftl", scenario: "default" },
        { pageId: "login-update-profile.ftl", scenario: "default" },
        { pageId: "register.ftl", scenario: "default" },
        { pageId: "register.ftl", scenario: "error" },
        { pageId: "login-passkeys-conditional-authenticate.ftl", scenario: "default" },
        { pageId: "error.ftl", scenario: "default" }
    ] as const;

    for (const themeName of themeNames) {
        for (const { pageId, scenario } of pagesToAudit) {
            it(`${themeName} — ${pageId} (${scenario})`, async () => {
                await renderPage({ pageId, themeName, scenario });

                const results = await axe.run(document.body, {
                    // jsdom ne calcule pas les styles : le contraste est vérifié dans Storybook (addon a11y).
                    rules: { "color-contrast": { enabled: false } }
                });
                const violations = results.violations.map(
                    violation =>
                        `${violation.id}: ${violation.nodes.map(node => node.target.join(" ")).join(", ")}`
                );
                expect(violations).toEqual([]);
            });
        }
    }
});

import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPreviewKcContext } from "../mocks";
import { captureSubmissions, renderKcContext, renderPage } from "@/test/renderKcPage";

describe("login.ftl — parcours de connexion", () => {
    it("NEXORA : affiche le titre, les champs et le bouton attendus", async () => {
        await renderPage({ pageId: "login.ftl", themeName: "wp-nexora" });

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Connectez-vous à votre espace");
        expect(screen.getByLabelText("Identifiant ou adresse e-mail")).toHaveAttribute("name", "username");
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("name", "password");
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("type", "password");
        expect(screen.getByRole("button", { name: "Se connecter" })).toHaveAttribute("type", "submit");
        expect(screen.getByRole("link", { name: "Mot de passe oublié ?" })).toBeInTheDocument();
    });

    it("conserve le contrat du formulaire Keycloak (action, méthode, champs cachés)", async () => {
        const { container, kcContext } = await renderPage({ pageId: "login.ftl" });
        const form = container.querySelector<HTMLFormElement>("#kc-form-login");

        expect(form).not.toBeNull();
        expect(form).toHaveAttribute("method", "post");
        expect(form).toHaveAttribute("action", kcContext.url.loginAction);
        expect(form!.querySelector('input[type="hidden"][name="credentialId"]')).not.toBeNull();
        expect(screen.getByRole("link", { name: "Mot de passe oublié ?" })).toHaveAttribute(
            "href",
            kcContext.url.loginResetCredentialsUrl
        );
    });

    it("soumet nativement identifiant, mot de passe et bouton émetteur, sans double envoi", async () => {
        const { user, container } = await renderPage({ pageId: "login.ftl" });
        const capture = captureSubmissions();

        await user.type(screen.getByLabelText("Identifiant ou adresse e-mail"), "marie.durand");
        await user.type(screen.getByLabelText("Mot de passe"), "S3cret!");
        await user.click(screen.getByRole("button", { name: "Se connecter" }));
        await user.click(screen.getByRole("button", { name: /Se connecter/ }));
        capture.stop();

        expect(capture.submissions).toHaveLength(2);
        const [first, second] = capture.submissions;
        expect(first.wasPrevented).toBe(false);
        expect(second.wasPrevented).toBe(true);

        const form = container.querySelector<HTMLFormElement>("#kc-form-login")!;
        const data = new FormData(form, first.submitter);
        expect(data.get("username")).toBe("marie.durand");
        expect(data.get("password")).toBe("S3cret!");
        expect(data.get("credentialId")).toBe("");
        expect(data.get("login")).toBe("Se connecter");

        // Le bouton n'est jamais désactivé : sa valeur reste transmise.
        expect(first.submitter).not.toBeDisabled();
    });

    it("le bouton « afficher le mot de passe » ne modifie que le type du champ", async () => {
        const { user } = await renderPage({ pageId: "login.ftl" });
        const toggle = screen.getByRole("button", { name: "Afficher le mot de passe" });

        expect(toggle).toHaveAttribute("aria-pressed", "false");
        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("type", "text");
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("name", "password");
    });

    it("NEXORA : le bouton « Continuer avec WhiteProvider » utilise l'URL fournie par Keycloak pour l'alias whiteprovider", async () => {
        const { kcContext } = await renderPage({ pageId: "login.ftl", themeName: "wp-nexora" });
        const link = screen.getByRole("link", { name: "Continuer avec WhiteProvider" });
        const provider = kcContext.social?.providers?.[0];

        expect(provider?.alias).toBe("whiteprovider");
        expect(link).toHaveAttribute("id", "social-whiteprovider");
        expect(link).toHaveAttribute("href", provider?.loginUrl);
    });

    it("affiche le fournisseur mis en avant en premier, puis les autres fournisseurs du realm", async () => {
        const { container } = await renderPage({
            pageId: "login.ftl",
            themeName: "wp-nexora",
            scenario: "sso"
        });
        const providers = within(container.querySelector<HTMLElement>("#kc-social-providers")!).getAllByRole(
            "link"
        );

        expect(providers.map(link => link.textContent?.trim())).toEqual([
            "Continuer avec WhiteProvider",
            "Microsoft Entra ID",
            "Google Workspace"
        ]);
    });

    it("n'affiche aucun bouton SSO si le fournisseur n'est pas configuré dans le realm", async () => {
        const { container } = await renderPage({ pageId: "login.ftl", themeName: "wp-whiteprovider" });

        expect(container.querySelector("#kc-social-providers")).toBeNull();
        expect(screen.queryByRole("link", { name: /Continuer avec/ })).toBeNull();
    });

    it("affiche les erreurs Keycloak sur les champs, de façon accessible", async () => {
        await renderPage({ pageId: "login.ftl", scenario: "error" });
        const username = screen.getByLabelText("Identifiant ou adresse e-mail");

        expect(username).toHaveAttribute("aria-invalid", "true");
        expect(username).toHaveAccessibleDescription("Identifiant ou mot de passe invalide.");
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("aria-invalid", "true");
        // Erreur de champ : le message global n'est pas répété.
        expect(document.getElementById("kc-message")).toBeNull();
    });

    it("assainit les messages du serveur (protection XSS)", async () => {
        const kcContext = getPreviewKcContext({
            pageId: "login.ftl",
            themeName: "wp-nexora",
            languageTag: "fr"
        });
        kcContext.message = {
            type: "error",
            summary: 'Erreur <img src="x" onerror="window.__xss = true"><script>window.__xss = true</script>'
        };
        await renderKcContext(kcContext);

        const message = document.getElementById("kc-message")!;
        expect(message).toHaveTextContent("Erreur");
        expect(message.querySelector("script")).toBeNull();
        expect(message.querySelector("[onerror]")).toBeNull();
        expect((window as { __xss?: boolean }).__xss).toBeUndefined();
    });

    it("utilisateur identifié : affiche le compte et le lien de redémarrage du flux", async () => {
        const { kcContext } = await renderPage({ pageId: "login.ftl", scenario: "identified" });

        expect(document.getElementById("kc-attempted-username")).toHaveTextContent("marie.durand@nexora.fr");
        expect(screen.getByRole("link", { name: /Changer de compte/ })).toHaveAttribute(
            "href",
            kcContext.url.loginRestartFlowUrl
        );
        expect(screen.queryByLabelText("Identifiant ou adresse e-mail")).toBeNull();
    });

    it("clés d'accès : expose le bouton et les formulaires attendus par le script WebAuthn de Keycloakify", async () => {
        const { container } = await renderPage({ pageId: "login.ftl", scenario: "passkeys" });

        expect(container.querySelector("#authenticateWebAuthnButton")).not.toBeNull();
        expect(container.querySelector("form#webauth")).not.toBeNull();
        for (const name of [
            "clientDataJSON",
            "authenticatorData",
            "signature",
            "credentialId",
            "userHandle",
            "error"
        ]) {
            expect(container.querySelector(`form#webauth input[name="${name}"]`)).not.toBeNull();
        }
        expect(screen.getByLabelText("Identifiant ou adresse e-mail")).toHaveAttribute(
            "autocomplete",
            "username webauthn"
        );
    });

    it("anglais : utilise les textes de la marque traduits", async () => {
        await renderPage({ pageId: "login.ftl", themeName: "wp-nexora", languageTag: "en" });

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sign in to your workspace");
        expect(screen.getByRole("link", { name: "Continue with WhiteProvider" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    });

    it("WhiteProvider : affiche la marque corporate", async () => {
        await renderPage({ pageId: "login.ftl", themeName: "wp-whiteprovider" });

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Connexion à votre espace");
        expect(screen.getAllByText("WhiteProvider & Altys Systems").length).toBeGreaterThan(0);
    });

    it("thème générique : reprend le nom d'affichage du realm", async () => {
        await renderPage({ pageId: "login.ftl", themeName: "wp-generic" });

        expect(screen.getAllByText("Client Démo").length).toBeGreaterThan(0);
        expect(document.title).toContain("Client Démo");
    });
});

describe("login.ftl — Cloudflare Turnstile", () => {
    afterEach(() => {
        delete window.turnstile;
    });

    it("n'affiche rien et ne charge aucun script sans clé fournie par Keycloak", async () => {
        const { container } = await renderPage({ pageId: "login.ftl" });

        expect(container.querySelector("#wp-turnstile")).toBeNull();
        expect(document.querySelector('script[src*="challenges.cloudflare.com"]')).toBeNull();
    });

    it("rend le widget dans le formulaire natif avec la clé, l'action et la langue", async () => {
        const render = vi.fn(() => "widget-1");
        const remove = vi.fn();
        window.turnstile = { render, remove };

        const { container, unmount } = await renderPage({
            pageId: "login.ftl",
            overrides: { wpTurnstileSiteKey: "1x00000000000000000000AA", wpTurnstileAction: "login" }
        });

        await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(1));
        const [target, options] = render.mock.calls[0] as unknown as [HTMLElement, Record<string, unknown>];
        expect(container.querySelector("#kc-form-login")?.contains(target)).toBe(true);
        expect(options).toMatchObject({
            sitekey: "1x00000000000000000000AA",
            action: "login",
            language: "fr"
        });

        unmount();
        expect(remove).toHaveBeenCalledWith("widget-1");
    });
});

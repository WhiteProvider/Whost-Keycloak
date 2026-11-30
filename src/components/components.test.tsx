import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { COLOR_SCHEME_STORAGE_KEY } from "@/lib/colorScheme";
import { renderPage } from "@/test/renderKcPage";
import { AlertMessage } from "./AlertMessage";
import { FormField } from "./FormField";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SanitizedHtml } from "./SanitizedHtml";

describe("ThemeSwitcher (intégré au gabarit)", () => {
    it("applique le mode sombre, mémorise le choix et se pilote au clavier", async () => {
        const { user } = await renderPage({ pageId: "login.ftl", themeName: "Whost-Theme" });
        const group = screen.getByRole("radiogroup", { name: "Apparence" });

        await user.click(screen.getByRole("radio", { name: "Sombre" }));
        expect(document.documentElement).toHaveClass("dark");
        expect(window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe("dark");
        expect(screen.getByRole("radio", { name: "Sombre" })).toHaveAttribute("aria-checked", "true");

        await user.keyboard("{ArrowLeft}");
        expect(screen.getByRole("radio", { name: "Système" })).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("radio", { name: "Système" })).toHaveFocus();

        await user.click(screen.getByRole("radio", { name: "Clair" }));
        expect(document.documentElement).not.toHaveClass("dark");
        expect(group.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    });

    it("injecte les couleurs de la marque dans les variables CSS", async () => {
        await renderPage({ pageId: "login.ftl", themeName: "Whost-Theme" });
        const style = document.documentElement.style;

        expect(style.getPropertyValue("--brand-primary-light")).toBe("#0a0a0b");
        expect(style.getPropertyValue("--wp-radius")).toBe("6px");
        expect(style.getPropertyValue("--wp-font-sans")).toContain("Inter Variable");
    });
});

describe("LanguageSwitcher", () => {
    const languages = [
        { languageTag: "fr", label: "Français", href: "?kc_locale=fr" },
        { languageTag: "en", label: "English", href: "?kc_locale=en" }
    ];

    it("liste les liens de changement de langue fournis par Keycloak", async () => {
        const user = userEvent.setup();
        render(
            <LanguageSwitcher
                label="Langue"
                currentLanguageTag="fr"
                currentLabel="Français"
                languages={languages}
            />
        );
        const trigger = screen.getByRole("button", { name: "Langue : Français" });

        expect(trigger).toHaveAttribute("aria-expanded", "false");
        await user.click(trigger);
        expect(trigger).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByRole("link", { name: "English" })).toHaveAttribute("href", "?kc_locale=en");
        expect(screen.getByRole("link", { name: /Français/ })).toHaveAttribute("aria-current", "true");
        expect(screen.getByRole("link", { name: /Français/ })).toHaveFocus();

        await user.keyboard("{ArrowDown}");
        expect(screen.getByRole("link", { name: "English" })).toHaveFocus();

        await user.keyboard("{Escape}");
        expect(trigger).toHaveAttribute("aria-expanded", "false");
        expect(trigger).toHaveFocus();
    });

    it("est masqué lorsqu'une seule langue est activée", () => {
        const { container } = render(
            <LanguageSwitcher
                label="Langue"
                currentLanguageTag="fr"
                currentLabel="Français"
                languages={languages.slice(0, 1)}
            />
        );
        expect(container).toBeEmptyDOMElement();
    });
});

describe("BrandLogo (gabarit Whost-Theme)", () => {
    it("affiche les logos WhiteProvider et Altys Systems avec les deux noms dans un même libellé", async () => {
        const { container } = await renderPage({
            pageId: "login.ftl",
            themeName: "Whost-Theme"
        });
        const sources = Array.from(container.querySelectorAll("img"), img => img.getAttribute("src"));

        expect(sources.some(src => src?.includes("whiteprovider/logo"))).toBe(true);
        expect(sources.some(src => src?.includes("altys/logo"))).toBe(true);
        // Même élément, donc même police, graisse et couleur pour les deux noms.
        expect(screen.getAllByText("WhiteProvider & Altys Systems").length).toBeGreaterThan(0);
    });

    it("regroupe support, sites et pages légales dans un menu déroulant du pied de page", async () => {
        const { user } = await renderPage({ pageId: "login.ftl", themeName: "Whost-Theme" });
        const footer = within(screen.getByRole("navigation", { name: "Aide et informations" }));
        const trigger = footer.getByRole("button", { name: "Aide et informations" });

        expect(footer.queryAllByRole("link")).toHaveLength(0);
        await user.click(trigger);
        expect(trigger).toHaveAttribute("aria-expanded", "true");

        const support = within(footer.getByRole("list", { name: "Support" }));
        const assistance = support.getByRole("link", { name: /Besoin d'aide/ });
        expect(assistance).toHaveAttribute("href", "https://assistance.whost.app/");
        expect(assistance).toHaveAttribute("target", "_blank");
        expect(support.getByRole("link", { name: /WhiteProvider/ })).toHaveAttribute(
            "href",
            "mailto:support@whiteprovider.pf"
        );
        expect(support.getByRole("link", { name: /Altys Systems/ })).toHaveAttribute(
            "href",
            "mailto:support@altyssystems.net"
        );
        expect(assistance).toHaveFocus();

        const websites = within(footer.getByRole("list", { name: "Sites internet" }));
        expect(websites.getByRole("link", { name: /whiteprovider\.pf/ })).toHaveAttribute(
            "href",
            "https://www.whiteprovider.pf/"
        );
        expect(websites.getByRole("link", { name: /altyssystems\.net/ })).toHaveAttribute("target", "_blank");

        const legal = within(footer.getByRole("list", { name: "Informations légales" }));
        expect(legal.getByRole("link", { name: "Mentions légales" })).toHaveAttribute(
            "href",
            "https://www.whiteprovider.pf/fr/mentions-legales"
        );

        await user.keyboard("{Escape}");
        expect(trigger).toHaveAttribute("aria-expanded", "false");
        expect(trigger).toHaveFocus();
    });
});

describe("FormField", () => {
    it("relie libellé, aide et erreur au champ", () => {
        render(
            <FormField
                id="email"
                name="email"
                label="Adresse e-mail"
                hint="Adresse professionnelle"
                error="Adresse invalide"
            />
        );
        const input = screen.getByLabelText("Adresse e-mail");

        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAccessibleDescription(/Adresse invalide/);
        expect(input).toHaveAccessibleDescription(/Adresse professionnelle/);
    });

    it("signale un champ obligatoire sans bloquer la soumission native", () => {
        render(<FormField id="totp" name="totp" label="Code" markRequired />);
        const input = screen.getByLabelText(/Code/);

        expect(input).toHaveAttribute("aria-required", "true");
        expect(input).not.toHaveAttribute("required");
    });
});

describe("AlertMessage et SanitizedHtml", () => {
    it("annonce les erreurs comme alertes", () => {
        render(<AlertMessage variant="error">Échec</AlertMessage>);
        expect(screen.getByRole("alert")).toHaveTextContent("Échec");
    });

    it("annonce les informations comme statut", () => {
        render(<AlertMessage variant="info">Info</AlertMessage>);
        expect(screen.getByRole("status")).toHaveTextContent("Info");
    });

    it("supprime scripts, gestionnaires d'événements et URL javascript:", () => {
        const { container } = render(
            <SanitizedHtml
                html={
                    '<b>ok</b><script>alert(1)</script><a href="javascript:alert(1)" onclick="alert(1)">lien</a>'
                }
            />
        );

        expect(container.querySelector("b")).toHaveTextContent("ok");
        expect(container.querySelector("script")).toBeNull();
        expect(container.querySelector("[onclick]")).toBeNull();
        expect(container.querySelector("a")?.getAttribute("href") ?? "").not.toMatch(/^javascript:/i);
    });
});

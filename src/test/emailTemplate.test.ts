import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { themes } from "@/themes";

const template = readFileSync(
    path.resolve(import.meta.dirname, "../keycloak-theme/email/html/template.ftl"),
    "utf8"
);

describe("gabarit des e-mails", () => {
    it("reprend l'identité et les contacts de Whost-Theme", () => {
        const brand = themes["Whost-Theme"];
        expect(template).toContain(`<#assign whostBrand = "${brand.productName}">`);
        expect(template).toContain(`href="${brand.support?.url}"`);
        for (const organization of brand.organizations ?? []) {
            expect(template).toContain(`href="${organization.website}"`);
            expect(template).toContain(`href="mailto:${organization.supportEmail}"`);
        }
    });

    it("conserve le contenu natif de Keycloak", () => {
        expect(template).toContain("<#nested>");
        expect(template).toContain('<#macro emailLayout title="" codeEmail=false>');
    });

    it("charge uniquement les logos servis par le thème Keycloak", () => {
        expect(Array.from(template.matchAll(/<img\s+src="([^"]+)"/g), match => match[1])).toEqual([
            "${url.resourcesUrl}/img/whiteprovider/logo.png",
            "${url.resourcesUrl}/img/altys/logo.png"
        ]);
        expect(template).not.toMatch(/<(?:link|script)\b|url\(|@import/i);
    });
});

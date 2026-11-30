import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { themes } from "@/themes";
import { themeNames } from "@/keycloak-theme/kc.gen";

const template = readFileSync(
    path.resolve(import.meta.dirname, "../keycloak-theme/email/html/template.ftl"),
    "utf8"
);

function brandLine(themeName: string): string {
    const line = template.split("\n").find(line => line.includes(`wpThemeName == "${themeName}"`));
    if (line === undefined) {
        return template.split("\n").find(line => line.includes(`"name": realmName`)) ?? "";
    }
    const lines = template.split("\n");
    return lines[lines.indexOf(line) + 1] ?? "";
}

describe("gabarit des e-mails", () => {
    it.each(themeNames)("reprend les couleurs et le nom de %s", themeName => {
        const brand = themes[themeName];
        const line = brandLine(themeName);
        expect(line).toContain(`"primary": "${brand.colors.light.primary}"`);
        expect(line).toContain(`"primaryForeground": "${brand.colors.light.primaryForeground}"`);
        if (brand.productName !== undefined) {
            expect(line).toContain(`"name": "${brand.productName}"`);
            expect(line).toContain(`"subtitle": "${brand.productSubtitle ?? ""}"`);
        }
        for (const organization of brand.organizations ?? []) {
            expect(line).toContain(new URL(organization.website).hostname);
            expect(line).toContain(organization.supportEmail);
        }
        if (brand.organizations === undefined && brand.support?.email !== undefined) {
            expect(line).toContain(`"support": "${brand.support.email}"`);
        }
    });

    it("conserve le contenu natif de Keycloak", () => {
        expect(template).toContain("<#nested>");
        expect(template).toContain("<#macro emailLayout>");
    });

    it("ne charge aucune ressource distante", () => {
        expect(template).not.toMatch(/<img|<link|<script|url\(|https?:\/\//i);
    });
});

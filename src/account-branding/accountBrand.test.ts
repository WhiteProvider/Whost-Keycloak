import { afterEach, describe, expect, it } from "vitest";
import { themes } from "@/themes";
import { applyAccountBrand, getAccountBrand } from "./accountBrand";

afterEach(() => {
    document.documentElement.removeAttribute("style");
});

describe("applyAccountBrand", () => {
    it("pose les variables de la marque et la mémorise pour l'en-tête", () => {
        const brand = applyAccountBrand("Whost-Theme");
        const { style } = document.documentElement;

        expect(brand).toBe(themes["Whost-Theme"]);
        expect(getAccountBrand()).toBe(themes["Whost-Theme"]);
        expect(style.getPropertyValue("--brand-primary-light")).toBe(
            themes["Whost-Theme"].colors.light.primary
        );
        expect(style.getPropertyValue("--brand-primary-dark")).toBe(
            themes["Whost-Theme"].colors.dark.primary
        );
        expect(style.getPropertyValue("--wp-font-sans")).toContain("Inter Variable");
    });

    it("se rabat sur le thème Whost pour un nom inconnu", () => {
        expect(applyAccountBrand("inconnu")).toBe(themes["Whost-Theme"]);
    });
});

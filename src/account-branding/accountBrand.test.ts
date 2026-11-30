import { afterEach, describe, expect, it } from "vitest";
import { themes } from "@/themes";
import { applyAccountBrand, getAccountBrand } from "./accountBrand";

afterEach(() => {
    document.documentElement.removeAttribute("style");
});

describe("applyAccountBrand", () => {
    it("pose les variables de la marque et la mémorise pour l'en-tête", () => {
        const brand = applyAccountBrand("wp-nexora");
        const { style } = document.documentElement;

        expect(brand).toBe(themes["wp-nexora"]);
        expect(getAccountBrand()).toBe(themes["wp-nexora"]);
        expect(style.getPropertyValue("--brand-primary-light")).toBe(
            themes["wp-nexora"].colors.light.primary
        );
        expect(style.getPropertyValue("--brand-primary-dark")).toBe(themes["wp-nexora"].colors.dark.primary);
        expect(style.getPropertyValue("--wp-font-sans")).toContain("Inter Variable");
    });

    it("se rabat sur le thème générique pour un nom inconnu", () => {
        expect(applyAccountBrand("inconnu")).toBe(themes["wp-generic"]);
    });
});

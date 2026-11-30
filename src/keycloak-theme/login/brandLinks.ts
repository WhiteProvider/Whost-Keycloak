import type { FooterLink, FooterLinkGroup } from "@/components";
import type { BrandConfig, LegalLinkKind } from "@/config";
import type { I18n } from "./i18n";

const LEGAL_LABEL_KEY = {
    privacy: "wpLegalPrivacy",
    terms: "wpLegalTerms",
    legalNotice: "wpLegalNotice",
    cookies: "wpLegalCookies"
} as const satisfies Record<LegalLinkKind, string>;

function portalLinks(brand: BrandConfig, msgStr: I18n["msgStr"]): FooterLink[] {
    const href = brand.support?.url;
    return href === undefined
        ? []
        : [{ label: msgStr("wpNeedHelp"), href, detail: hostname(href), external: true }];
}

/** Le portail d'assistance et les contacts e-mail pertinents pour la marque. */
export function supportLinks(brand: BrandConfig, msgStr: I18n["msgStr"]): FooterLink[] {
    const portal = portalLinks(brand, msgStr);
    if (brand.organizations !== undefined && brand.organizations.length > 0) {
        return [
            ...portal,
            ...brand.organizations.map(organization => ({
                label: msgStr("wpContactSupportOf", organization.name),
                href: `mailto:${organization.supportEmail}`
            }))
        ];
    }
    if (portal.length === 0 && brand.support?.email !== undefined) {
        return [
            {
                label: msgStr("wpContactSupport"),
                href: `mailto:${brand.support.email}`,
                detail: brand.support.email
            }
        ];
    }
    return portal;
}

function hostname(url: string): string {
    return new URL(url).hostname.replace(/^www\./, "");
}

/** Menu du pied de page : support, sites des sociétés, pages légales. */
export function footerGroups(brand: BrandConfig, msgStr: I18n["msgStr"]): FooterLinkGroup[] {
    const organizations = brand.organizations ?? [];
    const support =
        organizations.length > 0
            ? [
                  ...portalLinks(brand, msgStr),
                  ...organizations.map(organization => ({
                      label: organization.name,
                      detail: organization.supportEmail,
                      href: `mailto:${organization.supportEmail}`
                  }))
              ]
            : supportLinks(brand, msgStr);

    return [
        { label: msgStr("wpFooterSupport"), links: support },
        {
            label: msgStr("wpFooterWebsites"),
            links: organizations.map(organization => ({
                label: organization.name,
                detail: hostname(organization.website),
                href: organization.website,
                external: true
            }))
        },
        {
            label: msgStr("wpFooterLegal"),
            links: brand.legalLinks.map(link => ({
                label: msgStr(LEGAL_LABEL_KEY[link.kind]),
                href: link.href,
                external: true
            }))
        }
    ];
}

import type { FooterLinkGroup } from "@/components";
import type { BrandConfig, LegalLinkKind } from "@/config";
import type { I18n } from "./i18n";

export type BrandLink = { label: string; href: string };

const LEGAL_LABEL_KEY = {
    privacy: "wpLegalPrivacy",
    terms: "wpLegalTerms",
    legalNotice: "wpLegalNotice",
    cookies: "wpLegalCookies"
} as const satisfies Record<LegalLinkKind, string>;

/** Contacts du support : un par société si la marque en déclare, sinon le support unique. */
export function supportLinks(brand: BrandConfig, msgStr: I18n["msgStr"]): BrandLink[] {
    if (brand.organizations !== undefined && brand.organizations.length > 0) {
        return brand.organizations.map(organization => ({
            label: msgStr("wpContactSupportOf", organization.name),
            href: `mailto:${organization.supportEmail}`
        }));
    }
    if (brand.support?.url !== undefined) {
        return [{ label: msgStr("wpContactSupport"), href: brand.support.url }];
    }
    if (brand.support?.email !== undefined) {
        return [{ label: msgStr("wpContactSupport"), href: `mailto:${brand.support.email}` }];
    }
    return [];
}

function hostname(url: string): string {
    return new URL(url).hostname.replace(/^www\./, "");
}

/** Menu du pied de page : support, sites des sociétés, pages légales. */
export function footerGroups(brand: BrandConfig, msgStr: I18n["msgStr"]): FooterLinkGroup[] {
    const organizations = brand.organizations ?? [];
    const support =
        organizations.length > 0
            ? organizations.map(organization => ({
                  label: organization.name,
                  detail: organization.supportEmail,
                  href: `mailto:${organization.supportEmail}`
              }))
            : supportLinks(brand, msgStr).map(link => ({
                  ...link,
                  detail: link.href.startsWith("mailto:") ? link.href.slice("mailto:".length) : undefined,
                  external: !link.href.startsWith("mailto:")
              }));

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

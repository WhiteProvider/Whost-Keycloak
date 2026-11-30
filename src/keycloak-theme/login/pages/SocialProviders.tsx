import { Divider, SocialLoginButton, useBrand } from "@/components";
import type { I18n } from "../i18n";

type Provider = {
    loginUrl: string;
    alias: string;
    providerId: string;
    displayName: string;
};

/**
 * Boutons des fournisseurs d'identité fournis par Keycloak (`social.providers`).
 *
 * - Les URL sont celles générées par le serveur : aucun flux OAuth côté client.
 * - Le fournisseur mis en avant par la marque (ex. alias `whiteprovider` pour
 *   NEXORA) est affiché en premier avec son libellé dédié, uniquement s'il est
 *   réellement configuré et activé dans le realm.
 */
export function SocialProviders(props: {
    providers: Provider[] | undefined;
    i18n: I18n;
    showDivider: boolean;
}) {
    const { providers, i18n, showDivider } = props;
    const { brand } = useBrand();
    const { msgStr } = i18n;

    if (providers === undefined || providers.length === 0) {
        return null;
    }

    const featuredAlias = brand.featuredIdentityProvider?.alias;
    const featured = providers.find(provider => provider.alias === featuredAlias);
    const others = providers.filter(provider => provider !== featured);

    return (
        <div id="kc-social-providers" className="flex flex-col gap-5">
            {showDivider && <Divider label={msgStr("wpOr")} />}
            <h2 className="sr-only">{msgStr("identity-provider-login-label")}</h2>
            <ul className="flex flex-col gap-2.5">
                {featured !== undefined && (
                    <li>
                        <SocialLoginButton
                            featured
                            href={featured.loginUrl}
                            alias={featured.alias}
                            label={msgStr("brandFeaturedIdpLabel")}
                            logo={brand.featuredIdentityProvider?.logo}
                        />
                    </li>
                )}
                {others.map(provider => (
                    <li key={provider.alias}>
                        <SocialLoginButton
                            href={provider.loginUrl}
                            alias={provider.alias}
                            label={provider.displayName}
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
}

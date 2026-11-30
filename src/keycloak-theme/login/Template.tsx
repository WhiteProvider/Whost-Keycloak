import { useEffect, useState, type ReactNode } from "react";
import type { TemplateProps } from "keycloakify/login/TemplateProps";
import { useInitialize } from "keycloakify/login/Template.useInitialize";
import {
    AlertMessage,
    AuthCard,
    AuthFooter,
    AuthLayout,
    BrandLogo,
    LanguageSwitcher,
    SanitizedHtml,
    SecurityNotice,
    ThemeSwitcher,
    useBrand
} from "@/components";
import { ArrowLeftIcon, UserIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { footerGroups } from "./brandLinks";
import type { I18n } from "./i18n";
import type { KcContext } from "./KcContext";

const welcomeMessages = [
    { title: "brandWelcomeTitle", description: "brandWelcomeDescription" },
    { title: "brandOneAccountTitle", description: "brandOneAccountDescription" },
    { title: "brandHostingTitle", description: "brandHostingDescription" },
    { title: "brandSharedSignInTitle", description: "brandSharedSignInDescription" }
] as const;

export type ThemeTemplateProps = TemplateProps<KcContext, I18n> & {
    /** Sous-titre sous le titre de la carte. */
    subtitle?: ReactNode;
    /** Icône décorative de la carte. */
    icon?: ReactNode;
    /** Affiche l'encart anti-hameçonnage (si activé pour la marque). */
    showSecurityNotice?: boolean;
    /** Pages Keycloak non personnalisées : active les styles de secours. */
    variant?: "custom" | "fallback";
};

/**
 * Gabarit commun à toutes les pages de connexion.
 *
 * Reprend les responsabilités du Template Keycloakify d'origine :
 * - `useInitialize` : scripts Keycloak (contrôle de session multi-onglets,
 *   scripts déclarés par les authenticators) ;
 * - message global Keycloak (assaini) ;
 * - formulaire « Essayer une autre méthode » ;
 * - nom d'utilisateur en cours et redémarrage du flux.
 */
export default function Template(props: ThemeTemplateProps) {
    const {
        displayInfo = false,
        displayMessage = true,
        displayRequiredFields = false,
        headerNode,
        socialProvidersNode = null,
        infoNode = null,
        documentTitle,
        kcContext,
        i18n,
        doUseDefaultCss,
        children,
        subtitle,
        icon,
        showSecurityNotice = false,
        variant = "custom"
    } = props;

    const { msg, msgStr, currentLanguage, enabledLanguages } = i18n;
    const { auth, url, message, isAppInitiatedAction } = kcContext;
    const { brand, productName, colorScheme } = useBrand();
    const [welcomeMessage] = useState(
        () => welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)]
    );

    useEffect(() => {
        document.title = documentTitle ?? msgStr("loginTitle", productName);
    }, [documentTitle, msgStr, productName]);

    const { isReadyToRender } = useInitialize({ kcContext, doUseDefaultCss });

    if (!isReadyToRender) {
        return null;
    }

    const showAttemptedUsername =
        auth !== undefined && auth.showUsername === true && !auth.showResetCredentials;

    return (
        <AuthLayout
            layout={brand.layout}
            background={brand.background}
            skipToContentLabel={msgStr("wpSkipToContent")}
            logo={
                <BrandLogo
                    name={productName}
                    subtitle={brand.productSubtitle}
                    logo={brand.logo}
                    partner={brand.partnerLogo}
                />
            }
            aside={{ title: msgStr(welcomeMessage.title), description: msgStr(welcomeMessage.description) }}
            toolbar={
                <>
                    <LanguageSwitcher
                        label={msgStr("wpLanguage")}
                        currentLanguageTag={currentLanguage.languageTag}
                        currentLabel={currentLanguage.label}
                        languages={enabledLanguages}
                    />
                    {brand.colorScheme.allowUserToggle && (
                        <ThemeSwitcher
                            value={colorScheme.preference}
                            onChange={colorScheme.setPreference}
                            labels={{
                                group: msgStr("wpAppearance"),
                                light: msgStr("wpThemeLight"),
                                dark: msgStr("wpThemeDark"),
                                system: msgStr("wpThemeSystem")
                            }}
                        />
                    )}
                </>
            }
            footer={
                <AuthFooter
                    menuLabel={msgStr("wpFooterMenu")}
                    poweredBy={brand.showPoweredBy ? msgStr("wpPoweredBy") : undefined}
                    groups={footerGroups(brand, msgStr)}
                />
            }
        >
            <AuthCard
                title={headerNode ?? msg("loginAccountTitle")}
                subtitle={subtitle}
                icon={icon}
                framed={brand.layout === "centered"}
                beforeContent={
                    showAttemptedUsername ? (
                        <div
                            id="kc-username"
                            className="mb-5 flex items-center justify-between gap-3 rounded-control border border-border bg-surface-muted/60 py-1.5 ps-2 pe-1.5"
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-foreground-muted ring-1 ring-border"
                                >
                                    <UserIcon className="size-3.5" />
                                </span>
                                <span className="sr-only">{msgStr("wpSignedInAs")} : </span>
                                <span
                                    id="kc-attempted-username"
                                    className="truncate text-sm font-medium text-foreground"
                                >
                                    {auth.attemptedUsername}
                                </span>
                            </span>
                            <a
                                id="reset-login"
                                href={url.loginRestartFlowUrl}
                                className="inline-flex shrink-0 items-center gap-1 rounded-[calc(var(--wp-radius)-2px)] px-2 py-1 text-[0.8125rem] font-medium text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <ArrowLeftIcon className="size-3.5" />
                                {msg("wpNotYou")}
                            </a>
                        </div>
                    ) : undefined
                }
            >
                {displayRequiredFields && (
                    <p className="-mt-2 text-[0.8125rem] text-foreground-subtle">
                        {msg("wpRequiredFieldsHint")}
                    </p>
                )}

                {/* Les actions initiées par l'application n'affichent pas les avertissements de flux. */}
                {displayMessage &&
                    message !== undefined &&
                    (message.type !== "warning" || !isAppInitiatedAction) && (
                        <AlertMessage variant={message.type} id="kc-message">
                            <SanitizedHtml html={message.summary} />
                        </AlertMessage>
                    )}

                <div
                    className={cn("flex flex-col gap-5", variant === "fallback" && "wp-fallback")}
                    id="kc-content"
                >
                    {children}
                </div>

                {auth !== undefined && auth.showTryAnotherWayLink && (
                    <form id="kc-select-try-another-way-form" action={url.loginAction} method="post">
                        <input type="hidden" name="tryAnotherWay" value="on" />
                        <button
                            type="submit"
                            id="try-another-way"
                            className="w-full rounded-sm text-center text-sm font-medium text-foreground-muted underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {msg("doTryAnotherWay")}
                        </button>
                    </form>
                )}

                {socialProvidersNode}

                {displayInfo && infoNode !== null && (
                    <div id="kc-info" className="text-center text-sm text-foreground-muted">
                        {infoNode}
                    </div>
                )}

                {showSecurityNotice && brand.showSecurityNotice && (
                    <SecurityNotice
                        title={msgStr("wpSecurityNoticeTitle")}
                        description={msgStr("wpSecurityNoticeText", window.location.host)}
                    />
                )}
            </AuthCard>
        </AuthLayout>
    );
}

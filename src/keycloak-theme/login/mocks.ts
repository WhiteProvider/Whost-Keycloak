import { createGetKcContextMock } from "keycloakify/login/KcContext";
import type { DeepPartial } from "keycloakify/tools/DeepPartial";
import { kcEnvDefaults, themeNames, type ThemeName } from "../kc.gen";
import type { KcContext, KcContextExtension, KcContextExtensionPerPage } from "./KcContext";

/**
 * Contextes Keycloak simulés pour la prévisualisation locale, Storybook et
 * les tests. Basés sur les mocks officiels de Keycloakify.
 */
const kcContextExtension: KcContextExtension = {
    themeName: themeNames[0],
    properties: { ...kcEnvDefaults }
};

const kcContextExtensionPerPage: KcContextExtensionPerPage = {
    "wp-login-email-code.ftl": {
        wpEmailCodeAddress: "m•••e@nexora.fr",
        wpEmailCodeTtl: 5,
        wpEmailCodeLength: 6
    }
};

export const { getKcContextMock } = createGetKcContextMock({
    kcContextExtension,
    kcContextExtensionPerPage,
    overrides: {},
    overridesPerPage: {}
});

export type PageId = KcContext["pageId"];

export type LanguageTag = "fr" | "en";

/** Pages couvertes par la prévisualisation et les tests (personnalisées puis rendu de secours). */
export const PREVIEW_PAGES: { pageId: PageId; label: string; custom: boolean }[] = [
    { pageId: "login.ftl", label: "Connexion", custom: true },
    { pageId: "login-username.ftl", label: "Connexion — identifiant", custom: true },
    { pageId: "login-password.ftl", label: "Connexion — mot de passe", custom: true },
    { pageId: "login-reset-password.ftl", label: "Mot de passe oublié", custom: true },
    { pageId: "login-update-password.ftl", label: "Nouveau mot de passe", custom: true },
    { pageId: "login-verify-email.ftl", label: "Vérification e-mail", custom: true },
    { pageId: "login-config-totp.ftl", label: "Configuration OTP", custom: true },
    { pageId: "login-otp.ftl", label: "Vérification OTP", custom: true },
    { pageId: "wp-login-email-code.ftl", label: "Code par e-mail", custom: true },
    { pageId: "webauthn-authenticate.ftl", label: "WebAuthn / clé d'accès", custom: true },
    { pageId: "webauthn-register.ftl", label: "Enregistrer une clé d'accès", custom: true },
    { pageId: "login-update-profile.ftl", label: "Mise à jour du profil", custom: true },
    { pageId: "update-email.ftl", label: "Mise à jour de l'e-mail", custom: true },
    { pageId: "idp-review-user-profile.ftl", label: "Revue du profil (IdP)", custom: true },
    { pageId: "login-idp-link-confirm.ftl", label: "Liaison de compte — confirmation", custom: true },
    { pageId: "login-idp-link-email.ftl", label: "Liaison de compte — e-mail", custom: true },
    { pageId: "select-authenticator.ftl", label: "Choix de la méthode", custom: true },
    { pageId: "logout-confirm.ftl", label: "Confirmation de déconnexion", custom: true },
    { pageId: "terms.ftl", label: "Conditions d'utilisation", custom: true },
    { pageId: "delete-credential.ftl", label: "Suppression d'un identifiant", custom: true },
    { pageId: "login-page-expired.ftl", label: "Session expirée", custom: true },
    { pageId: "info.ftl", label: "Information", custom: true },
    { pageId: "error.ftl", label: "Erreur", custom: true },
    { pageId: "register.ftl", label: "Inscription", custom: true },
    {
        pageId: "login-passkeys-conditional-authenticate.ftl",
        label: "Clés d'accès (passkeys)",
        custom: true
    },
    { pageId: "login-recovery-authn-code-config.ftl", label: "Codes de récupération", custom: false },
    { pageId: "login-recovery-authn-code-input.ftl", label: "Saisie code de récupération", custom: false },
    { pageId: "login-reset-otp.ftl", label: "Réinitialisation OTP", custom: false },
    { pageId: "login-oauth-grant.ftl", label: "Consentement OAuth", custom: false },
    { pageId: "login-oauth2-device-verify-user-code.ftl", label: "Device flow", custom: false },
    { pageId: "webauthn-error.ftl", label: "Erreur WebAuthn", custom: false },
    { pageId: "select-organization.ftl", label: "Choix de l'organisation", custom: false },
    { pageId: "code.ftl", label: "Code d'autorisation", custom: false }
];

/** Realms simulés pour chaque thème (reflète la configuration de production). */
export const PREVIEW_REALMS: Record<ThemeName, { name: string; displayName: string }> = {
    "wp-generic": { name: "client-demo", displayName: "Client Démo" },
    "wp-nexora": { name: "nexora", displayName: "NEXORA" },
    "wp-whiteprovider": { name: "whiteprovider-altyssystems", displayName: "WhiteProvider" }
};

/** Fournisseurs d'identité simulés, tels que Keycloak les exposerait dans `social.providers`. */
export const PREVIEW_PROVIDERS: Record<
    ThemeName,
    { alias: string; displayName: string; providerId: string }[]
> = {
    "wp-generic": [],
    "wp-nexora": [{ alias: "whiteprovider", displayName: "WhiteProvider", providerId: "oidc" }],
    "wp-whiteprovider": []
};

export function messagesPerFieldMock(errors: Record<string, string>): KcContext["messagesPerField"] {
    const get = (fieldName: string) => errors[fieldName] ?? "";
    const existsError = (...fieldNames: string[]) => fieldNames.some(fieldName => get(fieldName) !== "");
    return {
        get,
        exists: fieldName => get(fieldName) !== "",
        existsError,
        printIfExists: (fieldName, text) => (get(fieldName) !== "" ? text : undefined),
        getFirstError: (...fieldNames) => fieldNames.map(get).find(message => message !== "") ?? ""
    };
}

export type PreviewScenario = "default" | "error" | "sso" | "passkeys" | "identified" | "app-initiated";

export const PREVIEW_SCENARIOS: { value: PreviewScenario; label: string }[] = [
    { value: "default", label: "Nominal" },
    { value: "error", label: "Erreurs de validation" },
    { value: "sso", label: "Plusieurs fournisseurs SSO" },
    { value: "passkeys", label: "Clés d'accès (WebAuthn conditionnel)" },
    { value: "identified", label: "Utilisateur déjà identifié" },
    { value: "app-initiated", label: "Action initiée par l'application" }
];

function scenarioOverrides(params: {
    pageId: PageId;
    scenario: PreviewScenario;
    languageTag: LanguageTag;
}): DeepPartial<KcContext> {
    const { pageId, scenario, languageTag } = params;
    const fr = languageTag === "fr";

    switch (scenario) {
        case "default":
            return {};
        case "error": {
            const invalidCredentials = fr
                ? "Identifiant ou mot de passe invalide."
                : "Invalid username or password.";
            const fieldErrorsByPage: Partial<Record<PageId, Record<string, string>>> = {
                "login.ftl": { username: invalidCredentials, password: invalidCredentials },
                "login-username.ftl": { username: fr ? "Utilisateur inconnu." : "Invalid username." },
                "login-password.ftl": { password: invalidCredentials },
                "login-reset-password.ftl": {
                    username: fr ? "Veuillez indiquer votre identifiant." : "Please specify username."
                },
                "login-update-password.ftl": {
                    password: fr
                        ? "Mot de passe invalide : longueur minimale de 12 caractères."
                        : "Invalid password: minimum length 12.",
                    "password-confirm": fr
                        ? "Les mots de passe ne correspondent pas."
                        : "Passwords don't match."
                },
                "login-otp.ftl": { totp: fr ? "Code invalide." : "Invalid authenticator code." },
                "wp-login-email-code.ftl": { emailCode: fr ? "Code incorrect." : "Incorrect code." },
                "login-config-totp.ftl": {
                    totp: fr ? "Code invalide." : "Invalid authenticator code.",
                    userLabel: fr ? "Veuillez nommer l'appareil." : "Please specify device name."
                },
                "register.ftl": {
                    username: fr ? "Ce nom d'utilisateur existe déjà." : "Username already exists.",
                    email: fr ? "Cette adresse e-mail est déjà utilisée." : "Email already exists.",
                    password: fr
                        ? "Mot de passe invalide : longueur minimale de 12 caractères."
                        : "Invalid password: minimum length 12."
                }
            };
            return {
                messagesPerField: messagesPerFieldMock(fieldErrorsByPage[pageId] ?? {}),
                message: {
                    type: "error",
                    summary: fr
                        ? "Une erreur est survenue, veuillez réessayer."
                        : "An error occurred, please try again."
                }
            } as DeepPartial<KcContext>;
        }
        case "sso":
            return {
                social: {
                    displayInfo: true,
                    providers: [
                        {
                            alias: "whiteprovider",
                            displayName: "WhiteProvider",
                            providerId: "oidc",
                            loginUrl: "#whiteprovider"
                        },
                        {
                            alias: "microsoft",
                            displayName: "Microsoft Entra ID",
                            providerId: "microsoft",
                            loginUrl: "#microsoft"
                        },
                        {
                            alias: "google",
                            displayName: "Google Workspace",
                            providerId: "google",
                            loginUrl: "#google"
                        }
                    ]
                }
            } as DeepPartial<KcContext>;
        case "passkeys":
            return { enableWebAuthnConditionalUI: true } as DeepPartial<KcContext>;
        case "identified":
            return {
                usernameHidden: true,
                auth: {
                    showUsername: true,
                    showResetCredentials: false,
                    attemptedUsername: "marie.durand@nexora.fr"
                }
            } as DeepPartial<KcContext>;
        case "app-initiated":
            return { isAppInitiatedAction: true } as DeepPartial<KcContext>;
    }
}

/** Contexte complet pour une page, un thème, une langue et un scénario donnés. */
export function getPreviewKcContext(params: {
    pageId: PageId;
    themeName: ThemeName;
    languageTag: LanguageTag;
    scenario?: PreviewScenario;
    buildLanguageUrl?: (languageTag: LanguageTag) => string;
    /** Surcharges supplémentaires, appliquées en dernier. */
    overrides?: DeepPartial<KcContext>;
}): KcContext {
    const {
        pageId,
        themeName,
        languageTag,
        scenario = "default",
        buildLanguageUrl = tag => `#lang-${tag}`,
        overrides = {}
    } = params;
    const realm = PREVIEW_REALMS[themeName];

    const baseOverrides = {
        themeName,
        realm: { name: realm.name, displayName: realm.displayName, displayNameHtml: realm.displayName },
        locale: {
            currentLanguageTag: languageTag,
            supported: [
                { languageTag: "fr", label: "Français", url: buildLanguageUrl("fr") },
                { languageTag: "en", label: "English", url: buildLanguageUrl("en") }
            ]
        },
        social: {
            displayInfo: true,
            providers: PREVIEW_PROVIDERS[themeName].map(provider => ({
                ...provider,
                loginUrl: `#${provider.alias}`
            }))
        }
    };

    return getKcContextMock({
        pageId,
        overrides: mergeDeep(
            mergeDeep(baseOverrides, scenarioOverrides({ pageId, scenario, languageTag })),
            overrides
        ) as DeepPartial<Extract<KcContext, { pageId: typeof pageId }>>
    });
}

function mergeDeep(target: object, source: object): object {
    const output: Record<string, unknown> = { ...(target as Record<string, unknown>) };
    for (const [key, value] of Object.entries(source)) {
        const current = output[key];
        output[key] =
            value !== null &&
            typeof value === "object" &&
            !Array.isArray(value) &&
            current !== null &&
            typeof current === "object" &&
            !Array.isArray(current)
                ? mergeDeep(current, value)
                : value;
    }
    return output;
}

import type { ExtendKcContext } from "keycloakify/login";
import type { KcEnvName, ThemeName } from "../kc.gen";

export type KcContextExtension = {
    themeName: ThemeName;
    properties: Record<KcEnvName, string> & {};
    /** Fournis par l'extension `keycloak-extensions/turnstile` sur les étapes qui l'utilisent. */
    wpTurnstileSiteKey?: string;
    wpTurnstileAction?: string;
};

export type KcContextExtensionPerPage = {
    /** Page de l'extension `keycloak-extensions/email-code` (second facteur par e-mail). */
    "wp-login-email-code.ftl": {
        /** Adresse du compte, partiellement masquée. */
        wpEmailCodeAddress: string;
        /** Durée de validité du code, en minutes. */
        wpEmailCodeTtl: number;
        wpEmailCodeLength: number;
    };
};

export type KcContext = ExtendKcContext<KcContextExtension, KcContextExtensionPerPage>;

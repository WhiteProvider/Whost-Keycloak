import type { ReactNode } from "react";
import { Checkbox, SanitizedHtml } from "@/components";
import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

/** Props des pages personnalisées : contexte Keycloak restreint à la page, et i18n. */
export type PageProps<PageId extends KcContext["pageId"]> = {
    kcContext: Extract<KcContext, { pageId: PageId }>;
    i18n: I18n;
};

type MessagesPerField = KcContext["messagesPerField"];

/**
 * Première erreur Keycloak pour les champs donnés, assainie.
 * Les messages restent ceux du serveur : aucune validation n'est réimplémentée.
 */
export function fieldError(
    messagesPerField: MessagesPerField,
    ...fieldNames: [string, ...string[]]
): ReactNode {
    if (!messagesPerField.existsError(...fieldNames)) {
        return undefined;
    }
    return <SanitizedHtml html={messagesPerField.getFirstError(...fieldNames)} />;
}

/** Libellé du champ identifiant selon la configuration du realm. */
export function usernameLabel(
    realm: { loginWithEmailAllowed: boolean; registrationEmailAsUsername: boolean },
    msgStr: I18n["msgStr"]
): string {
    if (!realm.loginWithEmailAllowed) {
        return msgStr("username");
    }
    return realm.registrationEmailAsUsername ? msgStr("email") : msgStr("usernameOrEmail");
}

/** Case « Déconnecter mes autres appareils » (champ `logout-sessions` attendu par Keycloak). */
export function LogoutOtherSessions(props: { i18n: I18n }) {
    return (
        <Checkbox
            id="logout-sessions"
            name="logout-sessions"
            value="on"
            label={props.i18n.msgStr("logoutOtherSessions")}
        />
    );
}

/**
 * Formulaires cachés requis par les scripts WebAuthn de Keycloak
 * (`webauthnAuthenticate.js`, `passkeysConditionalAuth.js`) : ils y
 * écrivent la réponse de l'authentificateur avant de soumettre.
 * Les identifiants et noms doivent rester strictement identiques.
 */
export function WebAuthnHiddenForms(props: {
    loginAction: string;
    authenticators: { credentialId: string }[] | undefined;
}) {
    const { loginAction, authenticators } = props;
    return (
        <>
            <form id="webauth" action={loginAction} method="post" hidden>
                <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
                <input type="hidden" id="authenticatorData" name="authenticatorData" />
                <input type="hidden" id="signature" name="signature" />
                <input type="hidden" id="credentialId" name="credentialId" />
                <input type="hidden" id="userHandle" name="userHandle" />
                <input type="hidden" id="error" name="error" />
            </form>
            {authenticators !== undefined && authenticators.length !== 0 && (
                <form id="authn_select" hidden>
                    {authenticators.map(authenticator => (
                        <input
                            key={authenticator.credentialId}
                            type="hidden"
                            name="authn_use_chk"
                            readOnly
                            value={authenticator.credentialId}
                        />
                    ))}
                </form>
            )}
        </>
    );
}

/** Identifiant du bouton auquel les scripts WebAuthn de Keycloak attachent leur gestionnaire. */
export const WEBAUTHN_BUTTON_ID = "authenticateWebAuthnButton";

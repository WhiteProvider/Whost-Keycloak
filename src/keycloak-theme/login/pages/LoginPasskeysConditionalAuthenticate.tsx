import { useScript } from "keycloakify/login/pages/LoginPasskeysConditionalAuthenticate.useScript";
import { FormField, PrimaryButton, TextLink } from "@/components";
import { FingerprintIcon } from "@/components/icons";
import Template from "../Template";
import { fieldError, WEBAUTHN_BUTTON_ID, WebAuthnHiddenForms, type PageProps } from "./shared";

/**
 * login-passkeys-conditional-authenticate.ftl — connexion par clé d'accès (passkey).
 *
 * Le script Keycloak `passkeysConditionalAuth.js` (chargé par `useScript`) détecte
 * l'interface conditionnelle du navigateur : si elle est disponible, il affiche
 * le champ identifiant (`autocomplete="username webauthn"`), sinon le bouton.
 * Il pilote directement `style.display` de `kc-form-login` et `kc-form-passkey-button`,
 * d'où le style en ligne initial (et non l'attribut `hidden`).
 */
export default function LoginPasskeysConditionalAuthenticate(
    props: PageProps<"login-passkeys-conditional-authenticate.ftl">
) {
    const { kcContext, i18n } = props;
    const { url, realm, login, usernameHidden, registrationDisabled, authenticators, messagesPerField } =
        kcContext;
    const { msg, msgStr } = i18n;

    useScript({ authButtonId: WEBAUTHN_BUTTON_ID, kcContext, i18n });

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<FingerprintIcon />}
            headerNode={msg("passkey-login-title")}
            subtitle={msg("wpPasskeyHint")}
            displayInfo={realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <span id="kc-registration">
                    {msg("noAccount")} <TextLink href={url.registrationUrl}>{msg("doRegister")}</TextLink>
                </span>
            }
        >
            <div id="kc-form" className="flex flex-col gap-4">
                <WebAuthnHiddenForms
                    loginAction={url.loginAction}
                    authenticators={authenticators?.authenticators}
                />

                {realm.password && (
                    <form
                        id="kc-form-login"
                        action={url.loginAction}
                        method="post"
                        style={{ display: "none" }}
                    >
                        {!usernameHidden && (
                            <FormField
                                id="username"
                                name="username"
                                type="text"
                                label={msgStr("passkey-autofill-select")}
                                autoFocus
                                autoComplete="username webauthn"
                                autoCapitalize="none"
                                spellCheck={false}
                                defaultValue={login.username ?? ""}
                                error={fieldError(messagesPerField, "username")}
                                errorId="input-error-username"
                            />
                        )}
                    </form>
                )}

                <div id="kc-form-passkey-button" style={{ display: "none" }}>
                    <PrimaryButton
                        id={WEBAUTHN_BUTTON_ID}
                        autoFocus
                        icon={<FingerprintIcon className="size-4" />}
                    >
                        {msgStr("passkey-doAuthenticate")}
                    </PrimaryButton>
                </div>
            </div>
        </Template>
    );
}

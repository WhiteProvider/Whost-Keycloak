import { useScript } from "keycloakify/login/pages/WebauthnRegister.useScript";
import { GhostButton, PrimaryButton } from "@/components";
import { FingerprintIcon, KeyIcon } from "@/components/icons";
import Template from "../Template";
import { LogoutOtherSessions, WEBAUTHN_BUTTON_ID, type PageProps } from "./shared";

/**
 * webauthn-register.ftl — enregistrement d'une clé de sécurité ou d'une clé
 * d'accès (actions WEBAUTHN_REGISTER / webauthn-register-passwordless).
 * Le script Keycloak `webauthnRegister.js` remplit le formulaire `register`
 * puis le soumet ; les identifiants des champs cachés doivent rester inchangés.
 */
export default function WebauthnRegister(props: PageProps<"webauthn-register.ftl">) {
    const { kcContext, i18n } = props;
    const { url, isSetRetry, isAppInitiatedAction } = kcContext;
    const { msg, msgStr } = i18n;

    useScript({ authButtonId: WEBAUTHN_BUTTON_ID, kcContext, i18n });

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<KeyIcon />}
            headerNode={msg("webauthn-registration-title")}
            subtitle={msg("wpPasskeyRegisterHint")}
        >
            <form id="register" action={url.loginAction} method="post" className="flex flex-col gap-4">
                <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
                <input type="hidden" id="attestationObject" name="attestationObject" />
                <input type="hidden" id="publicKeyCredentialId" name="publicKeyCredentialId" />
                <input type="hidden" id="authenticatorLabel" name="authenticatorLabel" />
                <input type="hidden" id="transports" name="transports" />
                <input type="hidden" id="authenticatorAttachment" name="authenticatorAttachment" />
                <input type="hidden" id="error" name="error" />
                <LogoutOtherSessions i18n={i18n} />
            </form>

            <div className="flex flex-col gap-2">
                <PrimaryButton id={WEBAUTHN_BUTTON_ID} icon={<FingerprintIcon className="size-4" />}>
                    {msgStr("doRegisterSecurityKey")}
                </PrimaryButton>

                {!isSetRetry && isAppInitiatedAction && (
                    <form action={url.loginAction} id="kc-webauthn-settings-form" method="post">
                        <GhostButton type="submit" id="cancelWebAuthnAIA" name="cancel-aia" value="true">
                            {msg("doCancel")}
                        </GhostButton>
                    </form>
                )}
            </div>
        </Template>
    );
}

import { useScript } from "keycloakify/login/pages/LoginPassword.useScript";
import { PasswordField, PrimaryButton, SecondaryButton, TextLink } from "@/components";
import { FingerprintIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, WEBAUTHN_BUTTON_ID, WebAuthnHiddenForms, type PageProps } from "./shared";

/** login-password.ftl — seconde étape : mot de passe pour l'utilisateur identifié. */
export default function LoginPassword(props: PageProps<"login-password.ftl">) {
    const { kcContext, i18n } = props;
    const { realm, url, messagesPerField, enableWebAuthnConditionalUI, authenticators } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();

    useScript({ webAuthnButtonId: WEBAUTHN_BUTTON_ID, kcContext, i18n });

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            headerNode={msg("doLogIn")}
            showSecurityNotice
            displayMessage={!messagesPerField.existsError("password")}
        >
            <form
                id="kc-form-login"
                action={url.loginAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                <PasswordField
                    id="password"
                    name="password"
                    label={msg("password")}
                    autoFocus
                    autoComplete="current-password"
                    error={fieldError(messagesPerField, "password")}
                    errorId="input-error-password"
                    showPasswordLabel={msgStr("showPassword")}
                    hidePasswordLabel={msgStr("hidePassword")}
                    capsLockLabel={msgStr("wpCapsLockOn")}
                    labelAside={
                        realm.resetPasswordAllowed ? (
                            <TextLink
                                href={url.loginResetCredentialsUrl}
                                variant="muted"
                                className="text-[0.8125rem]"
                            >
                                {msg("doForgotPassword")}
                            </TextLink>
                        ) : undefined
                    }
                />
                <PrimaryButton
                    type="submit"
                    id="kc-login"
                    name="login"
                    isLoading={isSubmitting}
                    className="mt-1"
                >
                    {msg("doLogIn")}
                </PrimaryButton>
            </form>

            {enableWebAuthnConditionalUI && (
                <>
                    <WebAuthnHiddenForms
                        loginAction={url.loginAction}
                        authenticators={authenticators?.authenticators}
                    />
                    <SecondaryButton id={WEBAUTHN_BUTTON_ID} icon={<FingerprintIcon className="size-4" />}>
                        {msgStr("passkey-doAuthenticate")}
                    </SecondaryButton>
                </>
            )}
        </Template>
    );
}

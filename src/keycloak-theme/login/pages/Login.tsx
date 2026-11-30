import { useScript } from "keycloakify/login/pages/Login.useScript";
import { Checkbox, FormField, PasswordField, PrimaryButton, SecondaryButton, TextLink } from "@/components";
import { FingerprintIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { TurnstileWidget } from "../Turnstile";
import { fieldError, usernameLabel, WEBAUTHN_BUTTON_ID, WebAuthnHiddenForms, type PageProps } from "./shared";
import { SocialProviders } from "./SocialProviders";

/**
 * login.ftl — identifiant + mot de passe, fournisseurs d'identité,
 * et clés d'accès (WebAuthn conditionnel) si activées dans le flux.
 *
 * Contrat Keycloak conservé : POST vers `url.loginAction` avec `username`,
 * `password`, `rememberMe`, `credentialId` ; liens fournis par le serveur.
 */
export default function Login(props: PageProps<"login.ftl">) {
    const { kcContext, i18n } = props;
    const {
        social,
        realm,
        url,
        usernameHidden,
        login,
        auth,
        registrationDisabled,
        messagesPerField,
        enableWebAuthnConditionalUI,
        authenticators
    } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();

    useScript({ webAuthnButtonId: WEBAUTHN_BUTTON_ID, kcContext, i18n });

    const credentialsError = fieldError(messagesPerField, "username", "password");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            headerNode={msg("brandLoginTitle")}
            subtitle={msg("brandLoginSubtitle")}
            showSecurityNotice
            displayMessage={!messagesPerField.existsError("username", "password")}
            displayInfo={realm.password && realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <span id="kc-registration">
                    {msg("noAccount")} <TextLink href={url.registrationUrl}>{msg("doRegister")}</TextLink>
                </span>
            }
            socialProvidersNode={
                realm.password ? (
                    <SocialProviders providers={social?.providers} i18n={i18n} showDivider />
                ) : undefined
            }
        >
            {realm.password && (
                <form
                    id="kc-form-login"
                    action={url.loginAction}
                    method="post"
                    onSubmit={onSubmit}
                    className="flex flex-col gap-4"
                >
                    {!usernameHidden && (
                        <FormField
                            id="username"
                            name="username"
                            type="text"
                            label={usernameLabel(realm, msgStr)}
                            defaultValue={login.username ?? ""}
                            autoFocus
                            autoComplete={enableWebAuthnConditionalUI ? "username webauthn" : "username"}
                            autoCapitalize="none"
                            spellCheck={false}
                            error={credentialsError}
                            errorId="input-error"
                        />
                    )}

                    <PasswordField
                        id="password"
                        name="password"
                        label={msg("password")}
                        autoComplete="current-password"
                        autoFocus={usernameHidden}
                        error={usernameHidden ? credentialsError : undefined}
                        errorId="input-error"
                        aria-invalid={messagesPerField.existsError("username", "password") || undefined}
                        aria-describedby={
                            !usernameHidden && credentialsError !== undefined ? "input-error" : undefined
                        }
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

                    {realm.rememberMe && !usernameHidden && (
                        <Checkbox
                            id="rememberMe"
                            name="rememberMe"
                            label={msg("rememberMe")}
                            defaultChecked={!!login.rememberMe}
                        />
                    )}

                    <input
                        type="hidden"
                        id="id-hidden-input"
                        name="credentialId"
                        value={auth.selectedCredential ?? ""}
                    />

                    {kcContext.wpTurnstileSiteKey !== undefined && (
                        <TurnstileWidget
                            siteKey={kcContext.wpTurnstileSiteKey}
                            action={kcContext.wpTurnstileAction ?? "login"}
                            languageTag={i18n.currentLanguage.languageTag}
                            unavailableMessage={msgStr("wpTurnstileUnavailable")}
                        />
                    )}

                    <PrimaryButton
                        type="submit"
                        id="kc-login"
                        name="login"
                        value={msgStr("doLogIn")}
                        isLoading={isSubmitting}
                        className="mt-1"
                    >
                        {msg("doLogIn")}
                    </PrimaryButton>
                </form>
            )}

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

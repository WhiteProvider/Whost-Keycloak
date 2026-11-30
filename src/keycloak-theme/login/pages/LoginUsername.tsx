import { useScript } from "keycloakify/login/pages/LoginUsername.useScript";
import { Checkbox, FormField, PrimaryButton, SecondaryButton, TextLink } from "@/components";
import { FingerprintIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, usernameLabel, WEBAUTHN_BUTTON_ID, WebAuthnHiddenForms, type PageProps } from "./shared";
import { SocialProviders } from "./SocialProviders";

/** login-username.ftl — première étape d'un flux en deux temps (identifiant seul). */
export default function LoginUsername(props: PageProps<"login-username.ftl">) {
    const { kcContext, i18n } = props;
    const {
        social,
        realm,
        url,
        usernameHidden,
        login,
        registrationDisabled,
        messagesPerField,
        enableWebAuthnConditionalUI,
        authenticators
    } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();

    useScript({ webAuthnButtonId: WEBAUTHN_BUTTON_ID, kcContext, i18n });

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            headerNode={msg("brandLoginTitle")}
            subtitle={msg("brandLoginSubtitle")}
            showSecurityNotice
            displayMessage={!messagesPerField.existsError("username")}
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
                            error={fieldError(messagesPerField, "username")}
                            errorId="input-error"
                        />
                    )}

                    {realm.rememberMe && !usernameHidden && (
                        <Checkbox
                            id="rememberMe"
                            name="rememberMe"
                            label={msg("rememberMe")}
                            defaultChecked={!!login.rememberMe}
                        />
                    )}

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

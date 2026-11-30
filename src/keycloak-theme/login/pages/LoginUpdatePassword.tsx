import { GhostButton, PasswordField, PrimaryButton } from "@/components";
import { LockIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, LogoutOtherSessions, type PageProps } from "./shared";

/**
 * login-update-password.ftl — nouveau mot de passe (réinitialisation ou action
 * obligatoire UPDATE_PASSWORD). La politique de mot de passe est appliquée
 * exclusivement par Keycloak : les erreurs serveur sont affichées telles quelles.
 */
export default function LoginUpdatePassword(props: PageProps<"login-update-password.ftl">) {
    const { kcContext, i18n } = props;
    const { url, messagesPerField, isAppInitiatedAction } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();

    const hasError = messagesPerField.existsError("password", "password-confirm");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<LockIcon />}
            headerNode={msg("updatePasswordTitle")}
            displayMessage={!hasError}
        >
            <form
                id="kc-passwd-update-form"
                action={url.loginAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                <PasswordField
                    id="password-new"
                    name="password-new"
                    label={msg("passwordNew")}
                    autoFocus
                    autoComplete="new-password"
                    aria-invalid={hasError || undefined}
                    error={fieldError(messagesPerField, "password")}
                    errorId="input-error-password"
                    showPasswordLabel={msgStr("showPassword")}
                    hidePasswordLabel={msgStr("hidePassword")}
                    capsLockLabel={msgStr("wpCapsLockOn")}
                />
                <PasswordField
                    id="password-confirm"
                    name="password-confirm"
                    label={msg("passwordConfirm")}
                    autoComplete="new-password"
                    aria-invalid={hasError || undefined}
                    error={fieldError(messagesPerField, "password-confirm")}
                    errorId="input-error-password-confirm"
                    showPasswordLabel={msgStr("showPassword")}
                    hidePasswordLabel={msgStr("hidePassword")}
                    capsLockLabel={msgStr("wpCapsLockOn")}
                />
                <LogoutOtherSessions i18n={i18n} />
                <div className="mt-1 flex flex-col gap-2">
                    <PrimaryButton type="submit" isLoading={isSubmitting}>
                        {msg("doSubmit")}
                    </PrimaryButton>
                    {isAppInitiatedAction && (
                        <GhostButton type="submit" name="cancel-aia" value="true" formNoValidate>
                            {msg("doCancel")}
                        </GhostButton>
                    )}
                </div>
            </form>
        </Template>
    );
}

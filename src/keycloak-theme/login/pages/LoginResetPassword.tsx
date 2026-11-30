import { FormField, PrimaryButton, TextLink } from "@/components";
import { ArrowLeftIcon, KeyIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, usernameLabel, type PageProps } from "./shared";

/** login-reset-password.ftl — demande de lien de réinitialisation (mot de passe oublié). */
export default function LoginResetPassword(props: PageProps<"login-reset-password.ftl">) {
    const { kcContext, i18n } = props;
    const { url, realm, auth, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<KeyIcon />}
            headerNode={msg("emailForgotTitle")}
            subtitle={
                realm.duplicateEmailsAllowed ? msg("emailInstructionUsername") : msg("wpResetPasswordHint")
            }
            showSecurityNotice
            displayMessage={!messagesPerField.existsError("username")}
        >
            <form
                id="kc-reset-password-form"
                action={url.loginAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                <FormField
                    id="username"
                    name="username"
                    type="text"
                    label={usernameLabel(realm, msgStr)}
                    autoFocus
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    defaultValue={auth.attemptedUsername ?? ""}
                    error={fieldError(messagesPerField, "username")}
                    errorId="input-error-username"
                />
                <PrimaryButton type="submit" isLoading={isSubmitting} className="mt-1">
                    {msg("doSubmit")}
                </PrimaryButton>
            </form>
            <div className="text-center text-sm">
                <TextLink href={url.loginUrl} variant="muted">
                    <ArrowLeftIcon className="size-3.5" />
                    {msg("wpBackToLogin")}
                </TextLink>
            </div>
        </Template>
    );
}

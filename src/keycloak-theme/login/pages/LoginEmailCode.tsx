import { FormField, PrimaryButton, SecondaryButton } from "@/components";
import { MailIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, type PageProps } from "./shared";

/**
 * wp-login-email-code.ftl — second facteur par code envoyé à l'adresse e-mail du compte
 * (extension `keycloak-extensions/email-code`). Le code est vérifié par Keycloak ; « Renvoyer »
 * soumet `resend`, le serveur applique le délai et le nombre maximal d'envois.
 */
export default function LoginEmailCode(props: PageProps<"wp-login-email-code.ftl">) {
    const { kcContext, i18n } = props;
    const { url, messagesPerField, wpEmailCodeAddress, wpEmailCodeTtl, wpEmailCodeLength } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();
    const resendGuard = useSubmitGuard();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<MailIcon />}
            headerNode={msg("wpEmailCodeTitle")}
            subtitle={msg("wpEmailCodeHint", wpEmailCodeAddress, String(wpEmailCodeTtl))}
            displayMessage={!messagesPerField.existsError("emailCode")}
        >
            <form
                id="kc-email-code-form"
                action={url.loginAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                <FormField
                    id="emailCode"
                    name="emailCode"
                    type="text"
                    label={msg("wpEmailCodeLabel")}
                    hideLabel
                    autoFocus
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    maxLength={wpEmailCodeLength + 2}
                    placeholder={"•".repeat(wpEmailCodeLength)}
                    inputClassName="h-12 text-center font-mono text-lg tracking-[0.4em]"
                    error={fieldError(messagesPerField, "emailCode")}
                    errorId="input-error-email-code"
                />

                <PrimaryButton
                    type="submit"
                    id="kc-login"
                    name="login"
                    value={msgStr("doLogIn")}
                    isLoading={isSubmitting}
                >
                    {msg("doLogIn")}
                </PrimaryButton>
            </form>

            <form
                id="kc-email-code-resend-form"
                action={url.loginAction}
                method="post"
                onSubmit={resendGuard.onSubmit}
            >
                <input type="hidden" name="resend" value="on" />
                <SecondaryButton type="submit" id="kc-email-code-resend" isLoading={resendGuard.isSubmitting}>
                    {msg("wpEmailCodeResend")}
                </SecondaryButton>
            </form>
        </Template>
    );
}

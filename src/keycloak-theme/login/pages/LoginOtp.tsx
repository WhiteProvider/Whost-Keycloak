import { FormField, PrimaryButton } from "@/components";
import { ShieldCheckIcon, SmartphoneIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, type PageProps } from "./shared";

/** login-otp.ftl — vérification du code à usage unique (second facteur). */
export default function LoginOtp(props: PageProps<"login-otp.ftl">) {
    const { kcContext, i18n } = props;
    const { otpLogin, url, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<ShieldCheckIcon />}
            headerNode={msg("loginOtpOneTime")}
            subtitle={msg("wpOtpHint")}
            displayMessage={!messagesPerField.existsError("totp")}
        >
            <form
                id="kc-otp-login-form"
                action={url.loginAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                {otpLogin.userOtpCredentials.length > 1 && (
                    <fieldset className="flex flex-col gap-2">
                        <legend className="sr-only">{msg("loginChooseAuthenticator")}</legend>
                        {otpLogin.userOtpCredentials.map((otpCredential, index) => (
                            <label
                                key={otpCredential.id}
                                htmlFor={`kc-otp-credential-${index}`}
                                className="flex cursor-pointer items-center gap-3 rounded-control border border-border bg-surface px-3.5 py-3 text-sm transition-colors hover:bg-surface-hover has-[:checked]:border-secondary has-[:checked]:ring-4 has-[:checked]:ring-ring has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring"
                            >
                                <input
                                    id={`kc-otp-credential-${index}`}
                                    type="radio"
                                    name="selectedCredentialId"
                                    value={otpCredential.id}
                                    defaultChecked={otpCredential.id === otpLogin.selectedCredentialId}
                                    className="size-4 accent-[var(--wp-primary)]"
                                />
                                <SmartphoneIcon className="size-4 text-foreground-muted" />
                                <span className="font-medium text-foreground">{otpCredential.userLabel}</span>
                            </label>
                        ))}
                    </fieldset>
                )}

                <FormField
                    id="otp"
                    name="otp"
                    type="text"
                    label={msg("loginOtpOneTime")}
                    hideLabel
                    autoFocus
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    placeholder="••• •••"
                    inputClassName="h-12 text-center font-mono text-lg tracking-[0.4em]"
                    error={fieldError(messagesPerField, "totp")}
                    errorId="input-error-otp-code"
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
        </Template>
    );
}

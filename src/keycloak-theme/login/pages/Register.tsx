import { useLayoutEffect, useState } from "react";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { Checkbox, FieldError, PrimaryButton, TextLink } from "@/components";
import { ArrowLeftIcon, UserPlusIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { TurnstileWidget } from "../Turnstile";
import UserProfileFormFields from "../UserProfileFormFields";
import { fieldError, type PageProps } from "./shared";

const { kcClsx } = getKcClsx({ doUseDefaultCss: false, classes: {} });

const FORM_ID = "kc-register-form";

declare global {
    interface Window {
        onSubmitRecaptcha?: () => void;
    }
}

/**
 * register.ftl — inscription en libre-service (si activée sur le realm).
 * Les champs, leurs règles et leur validation viennent du User Profile Keycloak ;
 * le reCAPTCHA éventuel est chargé par Keycloak (`kcContext.scripts`).
 */
export default function Register(props: PageProps<"register.ftl"> & { doMakeUserConfirmPassword: boolean }) {
    const { kcContext, i18n, doMakeUserConfirmPassword } = props;
    const {
        url,
        messagesPerField,
        messageHeader,
        recaptchaRequired,
        recaptchaVisible,
        recaptchaSiteKey,
        recaptchaAction,
        termsAcceptanceRequired
    } = kcContext;
    const { msg, msgStr, advancedMsg } = i18n;
    const [isFormSubmittable, setIsFormSubmittable] = useState(false);
    const [areTermsAccepted, setAreTermsAccepted] = useState(false);
    const { isSubmitting, onSubmit } = useSubmitGuard();

    useLayoutEffect(() => {
        window.onSubmitRecaptcha = () => {
            (document.getElementById(FORM_ID) as HTMLFormElement | null)?.requestSubmit();
        };
        return () => {
            delete window.onSubmitRecaptcha;
        };
    }, []);

    const isInvisibleRecaptcha =
        recaptchaRequired === true && !recaptchaVisible && recaptchaAction !== undefined;
    const isBlockedByTerms = termsAcceptanceRequired === true && !areTermsAccepted;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<UserPlusIcon />}
            headerNode={messageHeader !== undefined ? advancedMsg(messageHeader) : msg("registerTitle")}
            displayRequiredFields
            displayMessage={messagesPerField.exists("global")}
        >
            <form
                id={FORM_ID}
                action={url.registrationAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                <UserProfileFormFields
                    kcContext={kcContext}
                    i18n={i18n}
                    kcClsx={kcClsx}
                    onIsFormSubmittableValueChange={setIsFormSubmittable}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />

                {termsAcceptanceRequired === true && (
                    <div className="flex flex-col gap-3 rounded-control border border-border bg-surface-muted p-3">
                        <div className="text-sm">
                            <p className="font-medium text-foreground">{msg("termsTitle")}</p>
                            <div id="kc-registration-terms-text" className="mt-1 text-foreground-muted">
                                {msg("termsText")}
                            </div>
                        </div>
                        <Checkbox
                            id="termsAccepted"
                            name="termsAccepted"
                            label={msg("acceptTerms")}
                            checked={areTermsAccepted}
                            onChange={event => setAreTermsAccepted(event.target.checked)}
                            aria-invalid={messagesPerField.existsError("termsAccepted")}
                            aria-describedby={
                                messagesPerField.existsError("termsAccepted")
                                    ? "input-error-terms-accepted"
                                    : undefined
                            }
                        />
                        {messagesPerField.existsError("termsAccepted") && (
                            <FieldError id="input-error-terms-accepted">
                                {fieldError(messagesPerField, "termsAccepted")}
                            </FieldError>
                        )}
                    </div>
                )}

                {recaptchaRequired === true &&
                    (recaptchaVisible === true || recaptchaAction === undefined) && (
                        <div
                            className="g-recaptcha"
                            data-size="compact"
                            data-sitekey={recaptchaSiteKey}
                            data-action={recaptchaAction}
                        />
                    )}

                {kcContext.wpTurnstileSiteKey !== undefined && (
                    <TurnstileWidget
                        siteKey={kcContext.wpTurnstileSiteKey}
                        action={kcContext.wpTurnstileAction ?? "register"}
                        languageTag={i18n.currentLanguage.languageTag}
                        unavailableMessage={msgStr("wpTurnstileUnavailable")}
                    />
                )}

                {isInvisibleRecaptcha ? (
                    <PrimaryButton
                        type="submit"
                        className="g-recaptcha mt-1"
                        data-sitekey={recaptchaSiteKey}
                        data-callback="onSubmitRecaptcha"
                        data-action={recaptchaAction}
                        isLoading={isSubmitting}
                    >
                        {msg("doRegister")}
                    </PrimaryButton>
                ) : (
                    <PrimaryButton
                        type="submit"
                        className="mt-1"
                        disabled={!isFormSubmittable || isBlockedByTerms}
                        isLoading={isSubmitting}
                    >
                        {msg("doRegister")}
                    </PrimaryButton>
                )}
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

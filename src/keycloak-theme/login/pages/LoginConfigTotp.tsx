import { useState, type ReactNode } from "react";
import { FormField, GhostButton, PrimaryButton, TextLink } from "@/components";
import { CheckIcon, CopyIcon, SmartphoneIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import { fieldError, LogoutOtherSessions, type PageProps } from "./shared";

function Step(props: { index: number; title: ReactNode; children?: ReactNode }) {
    const { index, title, children } = props;
    return (
        <li className="relative flex gap-3.5 pb-6 last:pb-0">
            <span
                aria-hidden="true"
                className="relative z-10 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold text-foreground"
            >
                {index}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-sm font-medium leading-5 text-foreground">{title}</p>
                {children !== undefined && (
                    <div className="mt-3 text-sm text-foreground-muted">{children}</div>
                )}
            </div>
        </li>
    );
}

/**
 * login-config-totp.ftl — enrôlement de l'authentification à deux facteurs (TOTP/HOTP).
 * Le secret et le QR code sont générés par Keycloak ; le code saisi est vérifié côté serveur.
 */
export default function LoginConfigTotp(props: PageProps<"login-config-totp.ftl">) {
    const { kcContext, i18n } = props;
    const { url, isAppInitiatedAction, totp, mode, messagesPerField } = kcContext;
    const { msg, msgStr, advancedMsg } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();
    const [isCopied, setIsCopied] = useState(false);

    const copySecret = async () => {
        try {
            await navigator.clipboard.writeText(totp.totpSecretEncoded.replace(/\s/g, ""));
            setIsCopied(true);
            window.setTimeout(() => setIsCopied(false), 2000);
        } catch {
            // Presse-papiers indisponible : la clé reste sélectionnable à la main.
        }
    };

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<SmartphoneIcon />}
            headerNode={msg("loginTotpTitle")}
            displayMessage={!messagesPerField.existsError("totp", "userLabel")}
        >
            <ol
                id="kc-totp-settings"
                className="relative before:absolute before:start-3 before:top-3 before:bottom-3 before:w-px before:bg-border"
            >
                <Step index={1} title={msg("loginTotpStep1")}>
                    <ul id="kc-totp-supported-apps" className="flex flex-wrap gap-1.5">
                        {totp.supportedApplications.map(app => (
                            <li
                                key={app}
                                className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-[0.8125rem] text-foreground"
                            >
                                {advancedMsg(app)}
                            </li>
                        ))}
                    </ul>
                </Step>

                {mode === "manual" ? (
                    <>
                        <Step index={2} title={msg("loginTotpManualStep2")}>
                            <div className="flex items-center gap-2 rounded-control border border-border bg-surface-muted p-2 ps-3">
                                <code
                                    id="kc-totp-secret-key"
                                    aria-label={msgStr("wpTotpSecretLabel")}
                                    className="min-w-0 flex-1 break-all font-mono text-[0.8125rem] tracking-wider text-foreground select-all"
                                >
                                    {totp.totpSecretEncoded}
                                </code>
                                <button
                                    type="button"
                                    onClick={copySecret}
                                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[calc(var(--wp-radius)-2px)] border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {isCopied ? (
                                        <CheckIcon className="size-3.5 text-success" />
                                    ) : (
                                        <CopyIcon className="size-3.5" />
                                    )}
                                    <span aria-live="polite">
                                        {isCopied ? msg("wpCopied") : msg("wpCopy")}
                                    </span>
                                </button>
                            </div>
                            <p className="mt-2">
                                <TextLink href={totp.qrUrl} id="mode-barcode" variant="muted">
                                    {msg("loginTotpScanBarcode")}
                                </TextLink>
                            </p>
                        </Step>
                        <Step index={3} title={msg("loginTotpManualStep3")}>
                            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.8125rem]">
                                <dt>{msg("loginTotpType")}</dt>
                                <dd id="kc-totp-type" className="text-foreground">
                                    {msg(`loginTotp.${totp.policy.type}`)}
                                </dd>
                                <dt>{msg("loginTotpAlgorithm")}</dt>
                                <dd id="kc-totp-algorithm" className="text-foreground">
                                    {totp.policy.getAlgorithmKey()}
                                </dd>
                                <dt>{msg("loginTotpDigits")}</dt>
                                <dd id="kc-totp-digits" className="text-foreground">
                                    {totp.policy.digits}
                                </dd>
                                {totp.policy.type === "totp" ? (
                                    <>
                                        <dt>{msg("loginTotpInterval")}</dt>
                                        <dd id="kc-totp-period" className="text-foreground">
                                            {totp.policy.period}
                                        </dd>
                                    </>
                                ) : (
                                    <>
                                        <dt>{msg("loginTotpCounter")}</dt>
                                        <dd id="kc-totp-counter" className="text-foreground">
                                            {totp.policy.initialCounter}
                                        </dd>
                                    </>
                                )}
                            </dl>
                        </Step>
                    </>
                ) : (
                    <Step index={2} title={msg("loginTotpStep2")}>
                        <div className="inline-flex rounded-control border border-border bg-white p-3">
                            <img
                                id="kc-totp-secret-qr-code"
                                src={`data:image/png;base64, ${totp.totpSecretQrCode}`}
                                alt={msgStr("loginTotpStep2")}
                                width={168}
                                height={168}
                                className="size-42"
                            />
                        </div>
                        <p className="mt-2">
                            <TextLink href={totp.manualUrl} id="mode-manual" variant="muted">
                                {msg("loginTotpUnableToScan")}
                            </TextLink>
                        </p>
                    </Step>
                )}

                <Step index={mode === "manual" ? 4 : 3} title={msg("loginTotpStep3")}>
                    <p>{msg("loginTotpStep3DeviceName")}</p>
                </Step>
            </ol>

            <form
                action={url.loginAction}
                id="kc-totp-settings-form"
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4 border-t border-border pt-5"
            >
                <FormField
                    id="totp"
                    name="totp"
                    type="text"
                    label={msg("authenticatorCode")}
                    markRequired
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className="[&_input]:font-mono [&_input]:tracking-[0.3em]"
                    error={fieldError(messagesPerField, "totp")}
                    errorId="input-error-otp-code"
                />
                <input type="hidden" id="totpSecret" name="totpSecret" value={totp.totpSecret} />
                {mode && <input type="hidden" id="mode" value={mode} />}

                <FormField
                    id="userLabel"
                    name="userLabel"
                    type="text"
                    label={msg("loginTotpDeviceName")}
                    markRequired={totp.otpCredentials.length >= 1}
                    autoComplete="off"
                    error={fieldError(messagesPerField, "userLabel")}
                    errorId="input-error-otp-label"
                />

                <LogoutOtherSessions i18n={i18n} />

                <div className="mt-1 flex flex-col gap-2">
                    <PrimaryButton type="submit" id="saveTOTPBtn" isLoading={isSubmitting}>
                        {msg("doSubmit")}
                    </PrimaryButton>
                    {isAppInitiatedAction && (
                        <GhostButton
                            type="submit"
                            id="cancelTOTPBtn"
                            name="cancel-aia"
                            value="true"
                            formNoValidate
                        >
                            {msg("doCancel")}
                        </GhostButton>
                    )}
                </div>
            </form>
        </Template>
    );
}

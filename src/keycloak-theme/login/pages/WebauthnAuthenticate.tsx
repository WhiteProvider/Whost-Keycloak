import { Fragment } from "react";
import { useScript } from "keycloakify/login/pages/WebauthnAuthenticate.useScript";
import { PrimaryButton, TextLink } from "@/components";
import { FingerprintIcon, KeyIcon, SmartphoneIcon } from "@/components/icons";
import Template from "../Template";
import { WEBAUTHN_BUTTON_ID, WebAuthnHiddenForms, type PageProps } from "./shared";

function TransportIcon(props: { iconClass: string }) {
    switch (props.iconClass) {
        case "kcWebAuthnInternal":
            return <FingerprintIcon className="size-4" />;
        case "kcWebAuthnNFC":
        case "kcWebAuthnBLE":
            return <SmartphoneIcon className="size-4" />;
        default:
            return <KeyIcon className="size-4" />;
    }
}

/**
 * webauthn-authenticate.ftl — authentification par clé de sécurité / clé d'accès.
 * La cérémonie WebAuthn est exécutée par le script Keycloak `webauthnAuthenticate.js`
 * (chargé par `useScript`), déclenché au clic sur le bouton `authenticateWebAuthnButton`.
 */
export default function WebauthnAuthenticate(props: PageProps<"webauthn-authenticate.ftl">) {
    const { kcContext, i18n } = props;
    const { url, realm, registrationDisabled, authenticators, shouldDisplayAuthenticators } = kcContext;
    const { msg, msgStr, advancedMsg } = i18n;

    useScript({ authButtonId: WEBAUTHN_BUTTON_ID, kcContext, i18n });

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<FingerprintIcon />}
            headerNode={msg("webauthn-login-title")}
            subtitle={msg("wpPasskeyHint")}
            displayInfo={realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <span id="kc-registration">
                    {msg("noAccount")} <TextLink href={url.registrationUrl}>{msg("doRegister")}</TextLink>
                </span>
            }
        >
            <div id="kc-form-webauthn" className="flex flex-col gap-4">
                <WebAuthnHiddenForms
                    loginAction={url.loginAction}
                    authenticators={authenticators?.authenticators}
                />

                {authenticators !== undefined && shouldDisplayAuthenticators && (
                    <div className="flex flex-col gap-2">
                        {authenticators.authenticators.length > 1 && (
                            <p className="text-sm font-medium text-foreground">
                                {msg("webauthn-available-authenticators")}
                            </p>
                        )}
                        <ul className="flex flex-col gap-2">
                            {authenticators.authenticators.map((authenticator, i) => (
                                <li
                                    key={authenticator.credentialId}
                                    id={`kc-webauthn-authenticator-item-${i}`}
                                    className="flex items-start gap-3 rounded-control border border-border bg-surface px-3.5 py-3"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-foreground-muted"
                                    >
                                        <TransportIcon iconClass={authenticator.transports.iconClass} />
                                    </span>
                                    <div className="min-w-0 text-sm">
                                        <p
                                            id={`kc-webauthn-authenticator-label-${i}`}
                                            className="font-medium text-foreground"
                                        >
                                            {advancedMsg(authenticator.label)}
                                        </p>
                                        {authenticator.transports.displayNameProperties?.length ? (
                                            <p
                                                id={`kc-webauthn-authenticator-transport-${i}`}
                                                className="text-[0.8125rem] text-foreground-muted"
                                            >
                                                {authenticator.transports.displayNameProperties.map(
                                                    (property, j, all) => (
                                                        <Fragment key={property}>
                                                            {advancedMsg(property)}
                                                            {j !== all.length - 1 && ", "}
                                                        </Fragment>
                                                    )
                                                )}
                                            </p>
                                        ) : null}
                                        <p className="text-[0.8125rem] text-foreground-subtle">
                                            <span id={`kc-webauthn-authenticator-createdlabel-${i}`}>
                                                {msg("webauthn-createdAt-label")}
                                            </span>{" "}
                                            <span id={`kc-webauthn-authenticator-created-${i}`}>
                                                {authenticator.createdAt}
                                            </span>
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <PrimaryButton
                    id={WEBAUTHN_BUTTON_ID}
                    autoFocus
                    icon={<FingerprintIcon className="size-4" />}
                >
                    {msgStr("webauthn-doAuthenticate")}
                </PrimaryButton>
            </div>
        </Template>
    );
}

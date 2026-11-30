import {
    ChevronRightIcon,
    FingerprintIcon,
    KeyIcon,
    LockIcon,
    MailIcon,
    ShieldCheckIcon,
    SmartphoneIcon
} from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

function AuthenticatorIcon(props: { iconCssClass: string | undefined; displayName: string }) {
    const className = "size-4";
    // Authentificateur sans type d'identifiant : Keycloak ne fournit que la classe par défaut.
    if (props.displayName === "wp-email-code-display-name") {
        return <MailIcon className={className} />;
    }
    switch (props.iconCssClass) {
        case "kcAuthenticatorPasswordClass":
            return <LockIcon className={className} />;
        case "kcAuthenticatorOTPClass":
            return <SmartphoneIcon className={className} />;
        case "kcAuthenticatorWebAuthnClass":
            return <KeyIcon className={className} />;
        case "kcAuthenticatorWebAuthnPasswordlessClass":
            return <FingerprintIcon className={className} />;
        default:
            return <ShieldCheckIcon className={className} />;
    }
}

/**
 * select-authenticator.ftl — « Essayer une autre méthode » : choix de l'authentificateur.
 * Chaque option soumet `authenticationExecution` ; ces boutons ne sont jamais
 * désactivés afin que la valeur soit toujours transmise.
 */
export default function SelectAuthenticator(props: PageProps<"select-authenticator.ftl">) {
    const { kcContext, i18n } = props;
    const { url, auth } = kcContext;
    const { msg, advancedMsg } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            displayInfo={false}
            icon={<ShieldCheckIcon />}
            headerNode={msg("loginChooseAuthenticator")}
        >
            <form id="kc-select-credential-form" action={url.loginAction} method="post">
                <ul className="flex flex-col gap-2">
                    {auth.authenticationSelections.map(selection => (
                        <li key={selection.authExecId}>
                            <button
                                type="submit"
                                name="authenticationExecution"
                                value={selection.authExecId}
                                className="group flex w-full items-center gap-3 rounded-control border border-border bg-surface px-3.5 py-3 text-start transition-[background-color,border-color] hover:border-border-strong hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
                            >
                                <span
                                    aria-hidden="true"
                                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-foreground-muted"
                                >
                                    <AuthenticatorIcon
                                        iconCssClass={selection.iconCssClass}
                                        displayName={selection.displayName}
                                    />
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="text-sm font-medium text-foreground">
                                        {advancedMsg(selection.displayName)}
                                    </span>
                                    <span className="text-[0.8125rem] text-foreground-muted">
                                        {advancedMsg(selection.helpText)}
                                    </span>
                                </span>
                                <ChevronRightIcon className="size-4 shrink-0 text-foreground-subtle transition-transform group-hover:translate-x-0.5" />
                            </button>
                        </li>
                    ))}
                </ul>
            </form>
        </Template>
    );
}

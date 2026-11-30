import { SecondaryButton } from "@/components";
import { MailIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/** login-idp-link-email.ftl — liaison de compte confirmée par e-mail. */
export default function LoginIdpLinkEmail(props: PageProps<"login-idp-link-email.ftl">) {
    const { kcContext, i18n } = props;
    const { url, realm, brokerContext, idpAlias } = kcContext;
    const { msg } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<MailIcon />}
            headerNode={msg("emailLinkIdpTitle", idpAlias)}
        >
            <p id="instruction1" className="text-sm leading-6 text-foreground-muted">
                {msg("emailLinkIdp1", idpAlias, brokerContext.username, realm.displayName)}
            </p>
            <div className="flex flex-col gap-3 rounded-control border border-border bg-surface-muted/60 p-4 text-sm text-foreground-muted">
                <p id="instruction2">{msg("emailLinkIdp2")}</p>
                <SecondaryButton href={url.loginAction} size="md">
                    {msg("doClickHere")} {msg("emailLinkIdp3")}
                </SecondaryButton>
                <p id="instruction3">{msg("emailLinkIdp4")}</p>
                <SecondaryButton href={url.loginAction} size="md">
                    {msg("doClickHere")} {msg("emailLinkIdp5")}
                </SecondaryButton>
            </div>
        </Template>
    );
}

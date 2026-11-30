import { AlertMessage, SanitizedHtml, SecondaryButton, useBrand } from "@/components";
import { AlertTriangleIcon } from "@/components/icons";
import { supportLinks } from "../brandLinks";
import Template from "../Template";
import type { PageProps } from "./shared";

/** error.ftl — erreurs d'authentification (lien expiré, client invalide, accès refusé…). */
export default function ErrorPage(props: PageProps<"error.ftl">) {
    const { kcContext, i18n } = props;
    const { message, client, skipLink } = kcContext;
    const { msg, msgStr } = i18n;
    const { brand } = useBrand();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            displayMessage={false}
            icon={<AlertTriangleIcon />}
            headerNode={msg("errorTitle")}
        >
            <div id="kc-error-message" className="flex flex-col gap-5">
                <AlertMessage variant="error">
                    <SanitizedHtml html={message.summary} />
                </AlertMessage>
                <p className="text-[0.8125rem] leading-5 text-foreground-subtle">{msg("wpErrorHint")}</p>
                <div className="flex flex-col gap-2">
                    {!skipLink && !!client?.baseUrl && (
                        <SecondaryButton id="backToApplication" href={client.baseUrl}>
                            {msg("backToApplication")}
                        </SecondaryButton>
                    )}
                    {supportLinks(brand, msgStr).map(contact => (
                        <SecondaryButton
                            key={contact.href}
                            href={contact.href}
                            target={contact.external ? "_blank" : undefined}
                            rel={contact.external ? "noopener noreferrer" : undefined}
                            className="border-transparent shadow-none"
                        >
                            {contact.label}
                        </SecondaryButton>
                    ))}
                </div>
            </div>
        </Template>
    );
}

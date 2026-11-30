import { PrimaryButton, SanitizedHtml } from "@/components";
import { CheckCircleIcon, InfoIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/**
 * info.ftl — messages d'information Keycloak (e-mail envoyé, compte mis à jour,
 * actions requises, lien d'action…). Contenu assaini, liens fournis par le serveur.
 */
export default function Info(props: PageProps<"info.ftl">) {
    const { kcContext, i18n } = props;
    const { messageHeader, message, requiredActions, skipLink, pageRedirectUri, actionUri, client } =
        kcContext;
    const { advancedMsgStr, msg } = i18n;

    const body = (() => {
        let html = message.summary?.trim() ?? "";
        if (requiredActions) {
            html += " <b>";
            html += requiredActions
                .map(requiredAction => advancedMsgStr(`requiredAction.${requiredAction}`))
                .join(", ");
            html += "</b>";
        }
        return html;
    })();

    const action = (() => {
        if (skipLink) {
            return undefined;
        }
        if (pageRedirectUri) {
            return { href: pageRedirectUri, label: msg("backToApplication") };
        }
        if (actionUri) {
            return { href: actionUri, label: msg("proceedWithAction") };
        }
        if (client.baseUrl) {
            return { href: client.baseUrl, label: msg("backToApplication") };
        }
        return undefined;
    })();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            displayMessage={false}
            icon={message.type === "success" ? <CheckCircleIcon /> : <InfoIcon />}
            headerNode={
                <SanitizedHtml html={messageHeader ? advancedMsgStr(messageHeader) : message.summary} />
            }
        >
            <div id="kc-info-message" className="flex flex-col gap-5">
                {(messageHeader !== undefined || requiredActions !== undefined) && (
                    <SanitizedHtml as="p" className="wp-prose" html={body} />
                )}
                {action !== undefined && <PrimaryButton href={action.href}>{action.label}</PrimaryButton>}
            </div>
        </Template>
    );
}

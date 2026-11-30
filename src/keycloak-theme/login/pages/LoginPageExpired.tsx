import { PrimaryButton, SecondaryButton } from "@/components";
import { ClockIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/** login-page-expired.ftl — session d'authentification expirée : recommencer ou poursuivre. */
export default function LoginPageExpired(props: PageProps<"login-page-expired.ftl">) {
    const { kcContext, i18n } = props;
    const { url } = kcContext;
    const { msg } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<ClockIcon />}
            headerNode={msg("pageExpiredTitle")}
            subtitle={msg("wpPageExpiredHint")}
        >
            <div className="flex flex-col gap-2">
                <PrimaryButton id="loginRestartLink" href={url.loginRestartFlowUrl}>
                    {msg("wpPageExpiredRestart")}
                </PrimaryButton>
                <SecondaryButton id="loginContinueLink" href={url.loginAction}>
                    {msg("wpPageExpiredContinue")}
                </SecondaryButton>
            </div>
        </Template>
    );
}

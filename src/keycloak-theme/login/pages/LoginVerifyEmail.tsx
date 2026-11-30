import { SecondaryButton } from "@/components";
import { MailIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/**
 * login-verify-email.ftl — action obligatoire VERIFY_EMAIL.
 * Le renvoi de l'e-mail est un simple GET sur `url.loginAction`,
 * comme dans le thème Keycloak d'origine.
 */
export default function LoginVerifyEmail(props: PageProps<"login-verify-email.ftl">) {
    const { kcContext, i18n } = props;
    const { url, user } = kcContext;
    const { msg } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<MailIcon />}
            headerNode={msg("emailVerifyTitle")}
            subtitle={msg("emailVerifyInstruction1", user?.email ?? "")}
        >
            <p className="text-sm leading-6 text-foreground-muted">{msg("wpVerifyEmailHint")}</p>
            <div className="flex flex-col gap-2">
                <p className="text-sm text-foreground-muted">{msg("emailVerifyInstruction2")}</p>
                <SecondaryButton href={url.loginAction}>{msg("wpVerifyEmailResend")}</SecondaryButton>
            </div>
        </Template>
    );
}

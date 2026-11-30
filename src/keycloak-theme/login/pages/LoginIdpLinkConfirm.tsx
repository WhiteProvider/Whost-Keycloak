import { AlertMessage, PrimaryButton, SecondaryButton } from "@/components";
import { LinkIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/**
 * login-idp-link-confirm.ftl — un compte local existe déjà pour l'identité fédérée.
 * L'utilisateur choisit explicitement : revoir son profil ou lier les comptes
 * (Keycloak exigera ensuite une ré-authentification ou une vérification par e-mail).
 * Aucune liaison n'est automatique.
 */
export default function LoginIdpLinkConfirm(props: PageProps<"login-idp-link-confirm.ftl">) {
    const { kcContext, i18n } = props;
    const { url, idpAlias } = kcContext;
    const { msg } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<LinkIcon />}
            headerNode={msg("confirmLinkIdpTitle")}
        >
            <AlertMessage variant="info">{msg("wpLinkAccountHint")}</AlertMessage>
            <form
                id="kc-register-form"
                action={url.loginAction}
                method="post"
                className="flex flex-col gap-2"
            >
                <PrimaryButton type="submit" name="submitAction" id="linkAccount" value="linkAccount">
                    {msg("confirmLinkIdpContinue", idpAlias)}
                </PrimaryButton>
                <SecondaryButton type="submit" name="submitAction" id="updateProfile" value="updateProfile">
                    {msg("confirmLinkIdpReviewProfile")}
                </SecondaryButton>
            </form>
        </Template>
    );
}

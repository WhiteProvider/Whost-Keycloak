import { DangerButton, SecondaryButton } from "@/components";
import { AlertTriangleIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/** delete-credential.ftl — confirmation de suppression d'un identifiant (OTP, clé…). */
export default function DeleteCredential(props: PageProps<"delete-credential.ftl">) {
    const { kcContext, i18n } = props;
    const { url, credentialLabel } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            displayMessage={false}
            icon={<AlertTriangleIcon />}
            headerNode={msg("deleteCredentialTitle", credentialLabel)}
        >
            <p id="kc-delete-text" className="text-sm leading-6 text-foreground-muted">
                {msg("deleteCredentialMessage", credentialLabel)}
            </p>
            <form action={url.loginAction} method="POST" className="flex flex-col gap-2">
                <DangerButton type="submit" name="accept" id="kc-accept" value={msgStr("doConfirmDelete")}>
                    {msg("doConfirmDelete")}
                </DangerButton>
                <SecondaryButton type="submit" name="cancel-aia" id="kc-decline" value={msgStr("doCancel")}>
                    {msg("doCancel")}
                </SecondaryButton>
            </form>
        </Template>
    );
}

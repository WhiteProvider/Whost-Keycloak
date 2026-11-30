import { useState } from "react";
import { PrimaryButton, SecondaryButton } from "@/components";
import { LogOutIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import type { PageProps } from "./shared";

/** logout-confirm.ftl — confirmation de déconnexion (RP-initiated logout). */
export default function LogoutConfirm(props: PageProps<"logout-confirm.ftl">) {
    const { kcContext, i18n } = props;
    const { url, client, logoutConfirm } = kcContext;
    const { msg, msgStr } = i18n;
    const { isSubmitting, onSubmit } = useSubmitGuard();
    const [isCancelled, setIsCancelled] = useState(false);
    const returnUrl = logoutConfirm.skipLink ? undefined : client.baseUrl;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<LogOutIcon />}
            headerNode={msg("logoutConfirmTitle")}
            subtitle={isCancelled ? undefined : msg("logoutConfirmHeader")}
        >
            <div id="kc-logout-confirm">
                <div role="status" className="text-sm text-foreground-muted">
                    {isCancelled && msg("wpLogoutCancelled")}
                </div>
                {!isCancelled && (
                    <div className="flex flex-col gap-2">
                        <form action={url.logoutConfirmAction} method="POST" onSubmit={onSubmit}>
                            <input type="hidden" name="session_code" value={logoutConfirm.code} />
                            <PrimaryButton
                                type="submit"
                                name="confirmLogout"
                                value={msgStr("doLogout")}
                                id="kc-logout"
                                isLoading={isSubmitting}
                            >
                                {msg("doLogout")}
                            </PrimaryButton>
                        </form>
                        {!isSubmitting &&
                            (returnUrl ? (
                                <SecondaryButton href={returnUrl}>{msg("doCancel")}</SecondaryButton>
                            ) : (
                                <SecondaryButton onClick={() => setIsCancelled(true)}>
                                    {msg("doCancel")}
                                </SecondaryButton>
                            ))}
                    </div>
                )}
            </div>
        </Template>
    );
}

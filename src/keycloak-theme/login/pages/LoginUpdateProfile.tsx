import { useState } from "react";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { GhostButton, PrimaryButton } from "@/components";
import { UserIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import UserProfileFormFields from "../UserProfileFormFields";
import type { PageProps } from "./shared";

const { kcClsx } = getKcClsx({ doUseDefaultCss: false, classes: {} });

/** login-update-profile.ftl — action obligatoire UPDATE_PROFILE (attributs du User Profile). */
export default function LoginUpdateProfile(
    props: PageProps<"login-update-profile.ftl"> & { doMakeUserConfirmPassword: boolean }
) {
    const { kcContext, i18n, doMakeUserConfirmPassword } = props;
    const { messagesPerField, url, isAppInitiatedAction } = kcContext;
    const { msg } = i18n;
    const [isFormSubmittable, setIsFormSubmittable] = useState(false);
    const { isSubmitting, onSubmit } = useSubmitGuard();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<UserIcon />}
            displayRequiredFields
            headerNode={msg("loginProfileTitle")}
            displayMessage={messagesPerField.exists("global")}
        >
            <form
                id="kc-update-profile-form"
                action={url.loginAction}
                method="post"
                onSubmit={onSubmit}
                className="flex flex-col gap-4"
            >
                <UserProfileFormFields
                    kcContext={kcContext}
                    i18n={i18n}
                    kcClsx={kcClsx}
                    onIsFormSubmittableValueChange={setIsFormSubmittable}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
                <div className="mt-1 flex flex-col gap-2">
                    <PrimaryButton type="submit" disabled={!isFormSubmittable} isLoading={isSubmitting}>
                        {msg("doSubmit")}
                    </PrimaryButton>
                    {isAppInitiatedAction && (
                        <GhostButton type="submit" name="cancel-aia" value="true" formNoValidate>
                            {msg("doCancel")}
                        </GhostButton>
                    )}
                </div>
            </form>
        </Template>
    );
}

import { useState } from "react";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { PrimaryButton } from "@/components";
import { UserIcon } from "@/components/icons";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import UserProfileFormFields from "../UserProfileFormFields";
import type { PageProps } from "./shared";

const { kcClsx } = getKcClsx({ doUseDefaultCss: false, classes: {} });

/**
 * idp-review-user-profile.ftl — revue du profil lors de la première connexion
 * via un fournisseur fédéré (par exemple via un realm central).
 */
export default function IdpReviewUserProfile(
    props: PageProps<"idp-review-user-profile.ftl"> & { doMakeUserConfirmPassword: boolean }
) {
    const { kcContext, i18n, doMakeUserConfirmPassword } = props;
    const { url, messagesPerField } = kcContext;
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
            headerNode={msg("loginIdpReviewProfileTitle")}
            displayMessage={messagesPerField.exists("global")}
        >
            <form
                id="kc-idp-review-profile-form"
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
                <PrimaryButton
                    type="submit"
                    disabled={!isFormSubmittable}
                    isLoading={isSubmitting}
                    className="mt-1"
                >
                    {msg("doSubmit")}
                </PrimaryButton>
            </form>
        </Template>
    );
}

import { lazy, Suspense } from "react";
import DefaultPage from "keycloakify/login/DefaultPage";
import type { TemplateProps } from "keycloakify/login/TemplateProps";
import { BrandProvider } from "@/components";
import { getBrand } from "@/config";
import "@/styles/index.css";
import { fallbackClasses } from "./fallbackClasses";
import { useI18n, type I18n } from "./i18n";
import type { KcContext } from "./KcContext";
import Template from "./Template";
import UserProfileFormFields from "./UserProfileFormFields";

const Login = lazy(() => import("./pages/Login"));
const LoginUsername = lazy(() => import("./pages/LoginUsername"));
const LoginPassword = lazy(() => import("./pages/LoginPassword"));
const LoginResetPassword = lazy(() => import("./pages/LoginResetPassword"));
const LoginUpdatePassword = lazy(() => import("./pages/LoginUpdatePassword"));
const LoginVerifyEmail = lazy(() => import("./pages/LoginVerifyEmail"));
const LoginConfigTotp = lazy(() => import("./pages/LoginConfigTotp"));
const LoginOtp = lazy(() => import("./pages/LoginOtp"));
const LoginEmailCode = lazy(() => import("./pages/LoginEmailCode"));
const SsoContinue = lazy(() => import("./pages/SsoContinue"));
const WebauthnAuthenticate = lazy(() => import("./pages/WebauthnAuthenticate"));
const WebauthnRegister = lazy(() => import("./pages/WebauthnRegister"));
const LoginUpdateProfile = lazy(() => import("./pages/LoginUpdateProfile"));
const UpdateEmail = lazy(() => import("./pages/UpdateEmail"));
const IdpReviewUserProfile = lazy(() => import("./pages/IdpReviewUserProfile"));
const LoginIdpLinkConfirm = lazy(() => import("./pages/LoginIdpLinkConfirm"));
const LoginIdpLinkEmail = lazy(() => import("./pages/LoginIdpLinkEmail"));
const LoginPageExpired = lazy(() => import("./pages/LoginPageExpired"));
const LogoutConfirm = lazy(() => import("./pages/LogoutConfirm"));
const SelectAuthenticator = lazy(() => import("./pages/SelectAuthenticator"));
const Terms = lazy(() => import("./pages/Terms"));
const DeleteCredential = lazy(() => import("./pages/DeleteCredential"));
const Info = lazy(() => import("./pages/Info"));
const ErrorPage = lazy(() => import("./pages/Error"));
const Register = lazy(() => import("./pages/Register"));
const LoginPasskeysConditionalAuthenticate = lazy(
    () => import("./pages/LoginPasskeysConditionalAuthenticate")
);

/** Confirmer le mot de passe dans les formulaires User Profile (inscription…). */
const doMakeUserConfirmPassword = true;

/** Pages servies par le rendu de secours (styles du design system, structure Keycloakify). */
function FallbackTemplate(props: TemplateProps<KcContext, I18n>) {
    return <Template {...props} variant="fallback" />;
}

/**
 * Point d'entrée du thème de connexion.
 * La marque est déterminée par `kcContext.themeName`, c'est-à-dire par le
 * thème choisi dans la console d'administration du realm.
 */
export default function KcPage(props: { kcContext: KcContext }) {
    const { kcContext } = props;
    const { i18n } = useI18n({ kcContext });

    if (i18n.isFetchingTranslations) {
        // Évite d'afficher brièvement l'anglais (langue de repli) avant le français.
        return null;
    }

    return (
        <BrandProvider
            brand={getBrand(kcContext.themeName)}
            fallbackProductName={kcContext.realm.displayName || kcContext.realm.name}
        >
            <Suspense>
                <Page kcContext={kcContext} i18n={i18n} />
            </Suspense>
        </BrandProvider>
    );
}

function Page(props: { kcContext: KcContext; i18n: I18n }) {
    const { kcContext, i18n } = props;

    switch (kcContext.pageId) {
        case "login.ftl":
            return <Login kcContext={kcContext} i18n={i18n} />;
        case "login-username.ftl":
            return <LoginUsername kcContext={kcContext} i18n={i18n} />;
        case "login-password.ftl":
            return <LoginPassword kcContext={kcContext} i18n={i18n} />;
        case "login-reset-password.ftl":
            return <LoginResetPassword kcContext={kcContext} i18n={i18n} />;
        case "login-update-password.ftl":
            return <LoginUpdatePassword kcContext={kcContext} i18n={i18n} />;
        case "login-verify-email.ftl":
            return <LoginVerifyEmail kcContext={kcContext} i18n={i18n} />;
        case "login-config-totp.ftl":
            return <LoginConfigTotp kcContext={kcContext} i18n={i18n} />;
        case "login-otp.ftl":
            return <LoginOtp kcContext={kcContext} i18n={i18n} />;
        case "wp-login-email-code.ftl":
            return <LoginEmailCode kcContext={kcContext} i18n={i18n} />;
        case "wp-sso-continue.ftl":
            return <SsoContinue kcContext={kcContext} i18n={i18n} />;
        case "webauthn-authenticate.ftl":
            return <WebauthnAuthenticate kcContext={kcContext} i18n={i18n} />;
        case "webauthn-register.ftl":
            return <WebauthnRegister kcContext={kcContext} i18n={i18n} />;
        case "login-update-profile.ftl":
            return (
                <LoginUpdateProfile
                    kcContext={kcContext}
                    i18n={i18n}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
            );
        case "update-email.ftl":
            return (
                <UpdateEmail
                    kcContext={kcContext}
                    i18n={i18n}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
            );
        case "idp-review-user-profile.ftl":
            return (
                <IdpReviewUserProfile
                    kcContext={kcContext}
                    i18n={i18n}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
            );
        case "login-idp-link-confirm.ftl":
            return <LoginIdpLinkConfirm kcContext={kcContext} i18n={i18n} />;
        case "login-idp-link-email.ftl":
            return <LoginIdpLinkEmail kcContext={kcContext} i18n={i18n} />;
        case "login-page-expired.ftl":
            return <LoginPageExpired kcContext={kcContext} i18n={i18n} />;
        case "logout-confirm.ftl":
            return <LogoutConfirm kcContext={kcContext} i18n={i18n} />;
        case "select-authenticator.ftl":
            return <SelectAuthenticator kcContext={kcContext} i18n={i18n} />;
        case "terms.ftl":
            return <Terms kcContext={kcContext} i18n={i18n} />;
        case "delete-credential.ftl":
            return <DeleteCredential kcContext={kcContext} i18n={i18n} />;
        case "info.ftl":
            return <Info kcContext={kcContext} i18n={i18n} />;
        case "error.ftl":
            return <ErrorPage kcContext={kcContext} i18n={i18n} />;
        case "register.ftl":
            return (
                <Register
                    kcContext={kcContext}
                    i18n={i18n}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
            );
        case "login-passkeys-conditional-authenticate.ftl":
            return <LoginPasskeysConditionalAuthenticate kcContext={kcContext} i18n={i18n} />;
        default:
            return (
                <DefaultPage
                    kcContext={kcContext}
                    i18n={i18n}
                    classes={fallbackClasses}
                    Template={FallbackTemplate}
                    doUseDefaultCss={false}
                    UserProfileFormFields={UserProfileFormFields}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
            );
    }
}

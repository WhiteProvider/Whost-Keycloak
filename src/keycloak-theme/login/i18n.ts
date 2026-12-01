import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/**
 * Traductions du thème.
 *
 * - Les autres clés complètent les messages Keycloak par défaut.
 * - Keycloakify analyse ce fichier à la compilation : les traductions doivent
 *   rester déclarées en ligne (pas d'import depuis un autre fichier).
 * - La langue affichée est celle négociée par Keycloak : activer
 *   l'internationalisation du realm avec « fr » par défaut (voir README).
 *
 * @see https://docs.keycloakify.dev/features/i18n
 */
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        fr: {
            brandLoginTitle: "Connexion à votre espace",
            brandLoginSubtitle: "Espace sécurisé des collaborateurs WhiteProvider et Altys Systems.",
            brandWelcomeTitle: "L'infrastructure de confiance de vos applications.",
            brandWelcomeDescription:
                "Hébergement, identité et services managés par WhiteProvider et Altys Systems. Un seul compte pour l'ensemble de vos outils.",
            brandOneAccountTitle: "Un compte pour tous vos outils.",
            brandOneAccountDescription:
                "Connectez-vous avec votre compte WhiteProvider et Altys Systems pour accéder à vos applications professionnelles.",
            brandHostingTitle: "De l’hébergement à la connexion.",
            brandHostingDescription:
                "WhiteProvider et Altys Systems réunissent l’hébergement, l’identité et les services managés de vos applications.",
            brandSharedSignInTitle: "Deux équipes, un même accès.",
            brandSharedSignInDescription:
                "WhiteProvider et Altys Systems partagent un espace de connexion pour les outils que vous utilisez au quotidien.",
            brandFeaturedIdpLabel: "Continuer avec l'authentification unique",

            wpSkipToContent: "Aller au contenu principal",
            wpAppearance: "Apparence",
            wpThemeLight: "Clair",
            wpThemeDark: "Sombre",
            wpThemeSystem: "Système",
            wpLanguage: "Langue",
            wpOr: "ou",
            wpCapsLockOn: "Verrouillage des majuscules activé",
            wpLoading: "Chargement…",
            wpSsoContinueTitle: "Connexion en cours…",
            wpSsoContinueDescription:
                "Votre session est active. Vous allez être redirigé vers l’application.",
            wpSsoContinueNow: "Continuer maintenant",
            wpSecurityNoticeTitle: "Connexion sécurisée",
            wpSecurityNoticeText:
                "Vérifiez que l'adresse affichée est bien {0} avant de saisir vos identifiants. Nous ne vous demanderons jamais votre mot de passe par e-mail ou par téléphone.",
            wpLegalPrivacy: "Confidentialité",
            wpLegalTerms: "Conditions d'utilisation",
            wpLegalNotice: "Mentions légales",
            wpLegalCookies: "Cookies",
            wpFooterMenu: "Aide et informations",
            wpFooterSupport: "Support",
            wpFooterWebsites: "Sites internet",
            wpFooterLegal: "Informations légales",
            wpNeedHelp: "Besoin d'aide ?",
            wpContactSupport: "Contacter le support",
            wpContactSupportOf: "Support {0}",
            wpPoweredBy: "Sécurisé par WhiteProvider Identity",
            wpBackToLogin: "Retour à la connexion",
            wpLogoutCancelled: "Déconnexion annulée.",
            wpNotYou: "Changer de compte",
            wpSignedInAs: "Compte",
            wpOtpHint: "Saisissez le code généré par votre application d'authentification.",
            wpEmailCodeTitle: "Vérification par e-mail",
            wpEmailCodeHint: "Saisissez le code envoyé à {0}. Il expire dans {1} minutes.",
            wpEmailCodeLabel: "Code reçu par e-mail",
            wpEmailCodeResend: "Renvoyer un code",
            wpEmailCodeInvalid: "Code incorrect.",
            wpEmailCodeExpired: "Ce code n'est plus valide. Demandez-en un nouveau.",
            wpEmailCodeTooManyAttempts: "Trop d'essais. Demandez un nouveau code.",
            wpEmailCodeResent: "Un nouveau code vient de vous être envoyé.",
            wpEmailCodeResendWait: "Patientez {0} secondes avant de demander un nouveau code.",
            wpEmailCodeSendLimit: "Nombre maximal d'envois atteint. Recommencez la connexion.",
            wpEmailCodeSendFailed:
                "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques instants ou contactez le support.",
            "wp-email-code-display-name": "Code par e-mail",
            "wp-email-code-help-text": "Recevoir un code de vérification à votre adresse e-mail.",
            wpResetPasswordHint:
                "Indiquez votre identifiant ou votre adresse e-mail : nous vous enverrons un lien pour choisir un nouveau mot de passe.",
            wpPageExpiredRestart: "Recommencer la connexion",
            wpPageExpiredContinue: "Poursuivre",
            wpPageExpiredHint: "Pour votre sécurité, la page a expiré après une période d'inactivité.",
            wpErrorHint: "Si le problème persiste, contactez le support en indiquant l'heure de l'erreur.",
            wpTurnstileFailed: "La vérification anti-robot a échoué. Merci de réessayer.",
            wpTurnstileUnavailable:
                "La vérification anti-robot n'a pas pu se charger. Rechargez la page ou désactivez un éventuel bloqueur de contenu.",
            wpCopy: "Copier",
            wpCopied: "Copié",
            wpTotpSecretLabel: "Clé secrète",
            wpPasskeyHint: "Utilisez Touch ID, Face ID, Windows Hello ou une clé de sécurité.",
            wpPasskeyRegisterHint:
                "Les clés d'accès remplacent avantageusement les mots de passe : elles résistent à l'hameçonnage et restent sur vos appareils.",
            wpVerifyEmailHint: "Ouvrez l'e-mail et cliquez sur le lien pour activer votre compte.",
            wpVerifyEmailResend: "Renvoyer l'e-mail",
            wpLinkAccountHint:
                "Pour des raisons de sécurité, la liaison d'un compte externe doit être confirmée : elle n'est jamais effectuée automatiquement sur la seule base de l'adresse e-mail.",
            wpRequired: "Obligatoire",
            wpRequiredFieldsHint: "Les champs marqués d'un astérisque sont obligatoires.",

            // Ajustements de messages Keycloak par défaut (ton plus actuel)
            doLogIn: "Se connecter",
            username: "Identifiant",
            usernameOrEmail: "Identifiant ou adresse e-mail",
            email: "Adresse e-mail",
            doSubmit: "Valider",
            noAccount: "Pas encore de compte ?",
            doRegister: "Créer un compte",
            "identity-provider-login-label": "Ou continuer avec",
            "passkey-doAuthenticate": "Se connecter avec une clé d'accès",
            emailForgotTitle: "Mot de passe oublié",
            backToApplication: "Revenir à l'application",
            proceedWithAction: "Continuer",
            emailVerifyTitle: "Vérifiez votre adresse e-mail",
            loginTotpTitle: "Configurer la double authentification",
            loginOtpOneTime: "Code de vérification",
            authenticatorCode: "Code de vérification",
            loginTotpDeviceName: "Nom de l'appareil",
            "webauthn-login-title": "Connexion avec une clé de sécurité",
            "webauthn-doAuthenticate": "Utiliser ma clé de sécurité",
            "webauthn-registration-title": "Enregistrer une clé de sécurité",
            doRegisterSecurityKey: "Enregistrer la clé",
            errorTitle: "Une erreur est survenue",
            loginProfileTitle: "Complétez votre profil",
            updateEmailTitle: "Modifier l'adresse e-mail",
            termsTitle: "Conditions d'utilisation",
            doDecline: "Refuser",
            logoutOtherSessions: "Déconnecter mes autres appareils",

            // Messages absents du jeu de traductions françaises de Keycloak
            showPassword: "Afficher le mot de passe",
            hidePassword: "Masquer le mot de passe",
            deleteCredentialTitle: "Supprimer {0}",
            deleteCredentialMessage: "Voulez-vous supprimer {0} ?"
        },
        en: {
            brandLoginTitle: "Sign in to your workspace",
            brandLoginSubtitle: "Secure workspace for WhiteProvider and Altys Systems staff.",
            brandWelcomeTitle: "The trusted infrastructure behind your applications.",
            brandWelcomeDescription:
                "Hosting, identity and managed services by WhiteProvider and Altys Systems. One account for all your tools.",
            brandOneAccountTitle: "One account for all your tools.",
            brandOneAccountDescription:
                "Sign in with your WhiteProvider and Altys Systems account to access your work apps.",
            brandHostingTitle: "From hosting to sign-in.",
            brandHostingDescription:
                "WhiteProvider and Altys Systems bring together hosting, identity and managed services for your applications.",
            brandSharedSignInTitle: "One sign-in for both teams.",
            brandSharedSignInDescription:
                "WhiteProvider and Altys Systems share a sign-in for the tools you use every day.",
            brandFeaturedIdpLabel: "Continue with single sign-on",

            wpSkipToContent: "Skip to main content",
            wpAppearance: "Appearance",
            wpThemeLight: "Light",
            wpThemeDark: "Dark",
            wpThemeSystem: "System",
            wpLanguage: "Language",
            wpOr: "or",
            wpCapsLockOn: "Caps Lock is on",
            wpLoading: "Loading…",
            wpSsoContinueTitle: "Signing in…",
            wpSsoContinueDescription: "Your session is active. We’re taking you back to the application.",
            wpSsoContinueNow: "Continue now",
            wpSecurityNoticeTitle: "Secure sign-in",
            wpSecurityNoticeText:
                "Make sure the address shown is {0} before entering your credentials. We will never ask for your password by email or phone.",
            wpLegalPrivacy: "Privacy",
            wpLegalTerms: "Terms of use",
            wpLegalNotice: "Legal notice",
            wpLegalCookies: "Cookies",
            wpFooterMenu: "Help & information",
            wpFooterSupport: "Support",
            wpFooterWebsites: "Websites",
            wpFooterLegal: "Legal",
            wpNeedHelp: "Need help?",
            wpContactSupport: "Contact support",
            wpContactSupportOf: "{0} support",
            wpPoweredBy: "Secured by WhiteProvider Identity",
            wpBackToLogin: "Back to sign in",
            wpLogoutCancelled: "Sign-out cancelled.",
            wpNotYou: "Switch account",
            wpSignedInAs: "Account",
            wpOtpHint: "Enter the code generated by your authenticator app.",
            wpEmailCodeTitle: "Email verification",
            wpEmailCodeHint: "Enter the code sent to {0}. It expires in {1} minutes.",
            wpEmailCodeLabel: "Code received by email",
            wpEmailCodeResend: "Send a new code",
            wpEmailCodeInvalid: "Incorrect code.",
            wpEmailCodeExpired: "This code is no longer valid. Request a new one.",
            wpEmailCodeTooManyAttempts: "Too many attempts. Request a new code.",
            wpEmailCodeResent: "A new code has been sent to you.",
            wpEmailCodeResendWait: "Please wait {0} seconds before requesting a new code.",
            wpEmailCodeSendLimit: "Maximum number of emails reached. Please restart sign-in.",
            wpEmailCodeSendFailed:
                "The email could not be sent. Try again in a few moments or contact support.",
            "wp-email-code-display-name": "Email code",
            "wp-email-code-help-text": "Receive a verification code at your email address.",
            wpResetPasswordHint:
                "Enter your username or email address and we will send you a link to choose a new password.",
            wpPageExpiredRestart: "Restart sign-in",
            wpPageExpiredContinue: "Continue",
            wpPageExpiredHint: "For your security, this page expired after a period of inactivity.",
            wpErrorHint: "If the problem persists, contact support and mention the time of the error.",
            wpTurnstileFailed: "The anti-bot check failed. Please try again.",
            wpTurnstileUnavailable:
                "The anti-bot check could not load. Reload the page or disable any content blocker.",
            wpCopy: "Copy",
            wpCopied: "Copied",
            wpTotpSecretLabel: "Secret key",
            wpPasskeyHint: "Use Touch ID, Face ID, Windows Hello or a security key.",
            wpPasskeyRegisterHint:
                "Passkeys are a safer replacement for passwords: they resist phishing and stay on your devices.",
            wpVerifyEmailHint: "Open the email and click the link to activate your account.",
            wpVerifyEmailResend: "Resend email",
            wpLinkAccountHint:
                "For security reasons, linking an external account must be confirmed: it is never done automatically based on the email address alone.",
            wpRequired: "Required",
            wpRequiredFieldsHint: "Fields marked with an asterisk are required.",

            doLogIn: "Sign in",
            backToApplication: "Back to application",
            proceedWithAction: "Continue",
            "identity-provider-login-label": "Or continue with",
            doRegister: "Create an account",
            noAccount: "Don't have an account?",
            username: "Username",
            usernameOrEmail: "Username or email",
            email: "Email",
            doSubmit: "Submit",
            "passkey-doAuthenticate": "Sign in with a passkey",
            emailForgotTitle: "Forgot your password?",
            emailVerifyTitle: "Verify your email",
            loginTotpTitle: "Set up two-factor authentication",
            loginOtpOneTime: "One-time code",
            authenticatorCode: "One-time code",
            loginTotpDeviceName: "Device name",
            "webauthn-login-title": "Security key sign-in",
            "webauthn-doAuthenticate": "Use my security key",
            "webauthn-registration-title": "Register a security key",
            doRegisterSecurityKey: "Register key",
            errorTitle: "Something went wrong",
            loginProfileTitle: "Complete your profile",
            updateEmailTitle: "Update email",
            termsTitle: "Terms and conditions",
            doDecline: "Decline",
            logoutOtherSessions: "Sign out from other devices",
            showPassword: "Show password",
            hidePassword: "Hide password",
            deleteCredentialTitle: "Delete {0}",
            deleteCredentialMessage: "Do you want to delete {0}?"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };

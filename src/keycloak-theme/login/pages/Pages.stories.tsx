import type { Meta, StoryObj } from "../../kc.gen";
import { KcPageStory } from "../KcPageStory";

/** Pages personnalisées hors connexion : récupération, MFA, actions requises, pages système. */
const meta = {
    title: "Pages/Parcours",
    component: KcPageStory,
    parameters: { kcPage: true }
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Inscription: Story = { args: { pageId: "register.ftl" } };
export const InscriptionErreurs: Story = { args: { pageId: "register.ftl", scenario: "error" } };
export const InscriptionAvecConditions: Story = {
    args: { pageId: "register.ftl", overrides: { termsAcceptanceRequired: true } }
};
export const ClesDAcces: Story = { args: { pageId: "login-passkeys-conditional-authenticate.ftl" } };
export const MotDePasseOublie: Story = { args: { pageId: "login-reset-password.ftl" } };
export const NouveauMotDePasse: Story = { args: { pageId: "login-update-password.ftl" } };
export const NouveauMotDePasseErreurs: Story = {
    args: { pageId: "login-update-password.ftl", scenario: "error" }
};
export const VerificationEmail: Story = { args: { pageId: "login-verify-email.ftl" } };
export const ConfigurationOtp: Story = { args: { pageId: "login-config-totp.ftl" } };
export const VerificationOtp: Story = { args: { pageId: "login-otp.ftl" } };
export const VerificationOtpErreur: Story = { args: { pageId: "login-otp.ftl", scenario: "error" } };
export const CleDeSecurite: Story = { args: { pageId: "webauthn-authenticate.ftl" } };
export const EnregistrerCleDAcces: Story = { args: { pageId: "webauthn-register.ftl" } };
export const ChoixDeLaMethode: Story = { args: { pageId: "select-authenticator.ftl" } };
export const MiseAJourDuProfil: Story = { args: { pageId: "login-update-profile.ftl" } };
export const MiseAJourEmail: Story = { args: { pageId: "update-email.ftl" } };
export const RevueProfilIdp: Story = { args: { pageId: "idp-review-user-profile.ftl" } };
export const LiaisonDeCompte: Story = { args: { pageId: "login-idp-link-confirm.ftl" } };
export const LiaisonDeCompteEmail: Story = { args: { pageId: "login-idp-link-email.ftl" } };
export const ConditionsUtilisation: Story = { args: { pageId: "terms.ftl" } };
export const SuppressionIdentifiant: Story = { args: { pageId: "delete-credential.ftl" } };
export const ConfirmationDeconnexion: Story = { args: { pageId: "logout-confirm.ftl" } };
export const SessionExpiree: Story = { args: { pageId: "login-page-expired.ftl" } };
export const Information: Story = { args: { pageId: "info.ftl" } };
export const Erreur: Story = { args: { pageId: "error.ftl" } };

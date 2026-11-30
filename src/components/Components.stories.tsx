import { useState } from "react";
import type { Meta, StoryObj } from "@/keycloak-theme/kc.gen";
import type { ColorSchemePreference } from "@/config";
import whiteproviderLogo from "@/keycloak-theme/email/resources/img/whiteprovider/logo.png";
import altysLogo from "@/keycloak-theme/email/resources/img/altys/logo.png";
import {
    AlertMessage,
    AuthCard,
    BrandLogo,
    Checkbox,
    Divider,
    FormField,
    GhostButton,
    LanguageSwitcher,
    LoadingIndicator,
    PasswordField,
    PrimaryButton,
    SecondaryButton,
    SecurityNotice,
    SocialLoginButton,
    ThemeSwitcher
} from "./index";
import { KeyIcon } from "./icons";

/**
 * Catalogue des composants du design system.
 * La marque et l'apparence se changent depuis la barre d'outils.
 */
const meta = {
    title: "Design system/Composants",
    component: AuthCard
} satisfies Meta<typeof AuthCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Boutons: Story = {
    args: { title: "Boutons", children: null },
    render: () => (
        <div className="flex max-w-sm flex-col gap-3">
            <PrimaryButton>Se connecter</PrimaryButton>
            <PrimaryButton isLoading>Se connecter</PrimaryButton>
            <SecondaryButton icon={<KeyIcon className="size-4" />}>
                Se connecter avec une clé d'accès
            </SecondaryButton>
            <GhostButton>Annuler</GhostButton>
            <SocialLoginButton
                featured
                href="#"
                alias="whiteprovider"
                label="Continuer avec WhiteProvider"
                logo={{ light: whiteproviderLogo }}
            />
            <SocialLoginButton href="#" alias="microsoft" label="Microsoft Entra ID" />
        </div>
    )
};

export const ChampsDeFormulaire: Story = {
    args: { title: "Champs", children: null },
    render: () => (
        <form className="flex max-w-sm flex-col gap-4" onSubmit={event => event.preventDefault()}>
            <FormField
                id="sb-username"
                name="username"
                label="Identifiant ou adresse e-mail"
                autoComplete="username"
            />
            <FormField
                id="sb-email"
                name="email"
                label="Adresse e-mail"
                defaultValue="marie@"
                error="Adresse e-mail invalide."
                markRequired
            />
            <PasswordField
                id="sb-password"
                name="password"
                label="Mot de passe"
                showPasswordLabel="Afficher le mot de passe"
                hidePasswordLabel="Masquer le mot de passe"
                capsLockLabel="Verrouillage des majuscules activé"
                hint="12 caractères minimum."
            />
            <Checkbox id="sb-terms" name="termsAccepted" label="J’accepte les conditions d’utilisation" />
            <Divider label="ou" />
        </form>
    )
};

export const Messages: Story = {
    args: { title: "Messages", children: null },
    render: () => (
        <div className="flex max-w-md flex-col gap-3">
            <AlertMessage variant="success">Votre mot de passe a été mis à jour.</AlertMessage>
            <AlertMessage variant="info">Un e-mail de vérification vous a été envoyé.</AlertMessage>
            <AlertMessage variant="warning">Vous devez changer votre mot de passe.</AlertMessage>
            <AlertMessage variant="error">Identifiant ou mot de passe invalide.</AlertMessage>
            <SecurityNotice
                title="Connexion sécurisée"
                description="Vérifiez que l'adresse affichée est bien auth.example.test avant de saisir vos identifiants."
            />
            <LoadingIndicator label="Chargement…" />
        </div>
    )
};

function SwitchersDemo() {
    const [preference, setPreference] = useState<ColorSchemePreference>("system");
    return (
        <div className="flex items-center gap-3">
            <LanguageSwitcher
                label="Langue"
                currentLanguageTag="fr"
                currentLabel="Français"
                languages={[
                    { languageTag: "fr", label: "Français", href: "#" },
                    { languageTag: "en", label: "English", href: "#" }
                ]}
            />
            <ThemeSwitcher
                value={preference}
                onChange={setPreference}
                labels={{ group: "Apparence", light: "Clair", dark: "Sombre", system: "Système" }}
            />
        </div>
    );
}

export const Selecteurs: Story = {
    args: { title: "Sélecteurs", children: null },
    render: () => <SwitchersDemo />
};

export const Logos: Story = {
    args: { title: "Logos", children: null },
    render: () => (
        <div className="flex flex-col gap-6">
            <BrandLogo
                name="WhiteProvider & Altys Systems"
                logo={{ light: whiteproviderLogo, includesWordmark: false }}
                partner={{ name: "Altys Systems", light: altysLogo }}
            />
            <BrandLogo name="Client Démo" />
        </div>
    )
};

export const Carte: Story = {
    args: {
        title: "Connectez-vous à votre espace",
        subtitle: "Espace sécurisé des collaborateurs WhiteProvider et Altys Systems.",
        children: <PrimaryButton>Se connecter</PrimaryButton>
    },
    render: args => (
        <div className="max-w-[420px]">
            <AuthCard {...args} />
        </div>
    )
};

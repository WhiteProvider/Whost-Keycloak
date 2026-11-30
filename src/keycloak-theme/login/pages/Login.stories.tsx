import type { Meta, StoryObj } from "../../kc.gen";
import { KcPageStory } from "../KcPageStory";

/**
 * Page de connexion (login.ftl). La marque, la langue et l'apparence se
 * changent depuis la barre d'outils Storybook.
 */
const meta = {
    title: "Pages/Connexion",
    component: KcPageStory,
    args: { pageId: "login.ftl" },
    parameters: { kcPage: true }
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Nominal: Story = {};

export const ErreursDeValidation: Story = {
    args: { scenario: "error" }
};

export const PlusieursFournisseursSso: Story = {
    args: { scenario: "sso" }
};

export const ClesDAcces: Story = {
    args: { scenario: "passkeys" }
};

export const UtilisateurIdentifie: Story = {
    args: { scenario: "identified" }
};

export const SansInscriptionNiSso: Story = {
    args: {
        overrides: {
            realm: { registrationAllowed: false },
            social: { providers: [] }
        }
    }
};

export const IdentifiantParEmailUniquement: Story = {
    args: {
        overrides: {
            realm: { loginWithEmailAllowed: true, registrationEmailAsUsername: true }
        }
    }
};

export const ConnexionParIdentifiant: Story = {
    args: { pageId: "login-username.ftl" }
};

export const ConnexionParMotDePasse: Story = {
    args: { pageId: "login-password.ftl", scenario: "identified" }
};

import type { Meta, StoryObj } from "../../kc.gen";
import { KcPageStory } from "../KcPageStory";

/**
 * Pages servies par le rendu de secours : structure Keycloakify d'origine
 * (DefaultPage) habillée par le gabarit et les styles du design system.
 */
const meta = {
    title: "Pages/Rendu de secours",
    component: KcPageStory,
    parameters: { kcPage: true }
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const CodesDeRecuperation: Story = { args: { pageId: "login-recovery-authn-code-config.ftl" } };
export const SaisieCodeDeRecuperation: Story = { args: { pageId: "login-recovery-authn-code-input.ftl" } };
export const ReinitialisationOtp: Story = { args: { pageId: "login-reset-otp.ftl" } };
export const ConsentementOAuth: Story = { args: { pageId: "login-oauth-grant.ftl" } };
export const DeviceFlow: Story = { args: { pageId: "login-oauth2-device-verify-user-code.ftl" } };
export const ErreurWebAuthn: Story = { args: { pageId: "webauthn-error.ftl" } };
export const ChoixOrganisation: Story = { args: { pageId: "select-organization.ftl" } };
export const CodeAutorisation: Story = { args: { pageId: "code.ftl" } };

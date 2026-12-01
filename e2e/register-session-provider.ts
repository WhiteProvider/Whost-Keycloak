import { request } from "@playwright/test";

const providers = [
    { providerId: "wp-persistent-browser-session", name: "Persistent Browser Session (WhiteProvider)" },
    { providerId: "wp-sso-continue", name: "SSO Sign-In Transition (WhiteProvider)" }
];
const realms = ["whiteprovider-altyssystems", "workspace-e2e", "mfa-email-e2e", "turnstile-e2e"];

export default async function registerSessionProvider() {
    const baseURL = new URL(process.env.KEYCLOAK_URL ?? "http://localhost:8089");
    if (!["localhost", "127.0.0.1", "[::1]"].includes(baseURL.hostname)) {
        return;
    }

    const api = await request.newContext({ baseURL: baseURL.href, failOnStatusCode: true, maxRedirects: 0 });
    try {
        const response = await api.post("/realms/master/protocol/openid-connect/token", {
            form: {
                grant_type: "password",
                client_id: "admin-cli",
                username: process.env.KC_BOOTSTRAP_ADMIN_USERNAME ?? "admin",
                password: process.env.KC_BOOTSTRAP_ADMIN_PASSWORD ?? "admin"
            }
        });
        const { access_token: token } = (await response.json()) as { access_token: string };
        const headers = { Authorization: `Bearer ${token}` };

        for (const realm of realms) {
            const path = `/admin/realms/${realm}/authentication`;
            const configured = await api.get(`${path}/required-actions`, { headers });
            const actions = (await configured.json()) as { alias: string }[];
            for (const provider of providers.filter(
                ({ providerId }) => !actions.some(action => action.alias === providerId)
            )) {
                // L'API ajoute le fournisseur aux actions natives installées à l'import du realm.
                await api.post(`${path}/register-required-action`, {
                    headers,
                    data: provider
                });
            }
        }
    } finally {
        await api.dispose();
    }
}

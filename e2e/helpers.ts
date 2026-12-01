import { createHash, createHmac, randomBytes } from "node:crypto";
import { createServer, type Server } from "node:http";
import { expect, test, type Page } from "@playwright/test";

export const KEYCLOAK_ORIGIN = new URL(process.env.KEYCLOAK_URL ?? "http://localhost:8089").origin;
export const APP_ORIGIN = "http://localhost:8090";
const REDIRECT_URI = `${APP_ORIGIN}/callback`;

/** Application cliente factice : reçoit la redirection finale (code d'autorisation). */
export function withAppServer() {
    let appServer: Server;

    test.beforeAll(async () => {
        appServer = createServer((_request, response) => {
            response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
            response.end("callback");
        });
        await new Promise<void>(resolve => appServer.listen(8090, "localhost", resolve));
    });

    test.afterAll(async () => {
        await new Promise<void>(resolve => appServer.close(() => resolve()));
    });
}

/** Démarre un flux OIDC Authorization Code + PKCE, comme le ferait l'application cliente. */
export async function startLogin(
    page: Page,
    options: { realm?: string; locale?: string; waitForLoginPage?: boolean; prompt?: "none" | "login" } = {}
) {
    const { realm = "workspace-e2e", locale, waitForLoginPage = true, prompt } = options;
    const verifier = randomBytes(32).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    const state = randomBytes(8).toString("hex");
    const params = new URLSearchParams({
        client_id: "whost-e2e-client",
        redirect_uri: REDIRECT_URI,
        response_type: "code",
        scope: "openid",
        state,
        code_challenge: challenge,
        code_challenge_method: "S256"
    });
    if (locale !== undefined) {
        params.set("ui_locales", locale);
    }
    if (prompt !== undefined) {
        params.set("prompt", prompt);
    }

    await page.goto(`/realms/${realm}/protocol/openid-connect/auth?${params.toString()}`);
    if (waitForLoginPage) {
        await expect(page.locator("h1")).toBeVisible();
    }
    return { state, verifier };
}

export async function expectRedirectedWithCode(page: Page) {
    await page.waitForURL(url => url.origin === APP_ORIGIN, { timeout: 15_000 });
    const url = new URL(page.url());
    expect(url.searchParams.get("code")).toBeTruthy();
    expect(url.searchParams.get("error")).toBeNull();
}

export async function expectPersistentBrowserSession(page: Page, realm: string) {
    const cookies = await page.context().cookies(`${KEYCLOAK_ORIGIN}/realms/${realm}/`);
    const identity = cookies.find(cookie => cookie.name === "KEYCLOAK_IDENTITY");
    expect(identity).toBeDefined();
    const days = (identity!.expires - Date.now() / 1000) / 86_400;
    expect(days).toBeGreaterThan(90);
    return identity!.expires;
}

export async function submitPassword(page: Page, username: string, password: string) {
    await page.getByLabel("Identifiant ou adresse e-mail").fill(username);
    await page.getByLabel("Mot de passe", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Se connecter", exact: true }).click();
}

/** Ouvre l'espace compte du realm (connexion via le thème de connexion). */
export async function openAccount(page: Page, realm: string, username: string, password: string) {
    await page.goto(`/realms/${realm}/account/`);
    await submitPassword(page, username, password);
    await page.waitForURL(url => url.pathname.startsWith(`/realms/${realm}/account`));
}

/** Demande un e-mail de réinitialisation du mot de passe depuis la page de connexion. */
export async function requestPasswordReset(page: Page, realm: string, username: string) {
    await page.goto(`/realms/${realm}/account/`);
    await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
    await page.locator('#kc-reset-password-form input[name="username"]').fill(username);
    await page.locator('#kc-reset-password-form button[type="submit"]').click();
    await expect(page.locator("h1")).toBeVisible();
}

/**
 * Code TOTP (RFC 6238, HMAC-SHA1, 6 chiffres, 30 s) calculé côté test.
 * `secret` : secret brut tel que stocké par Keycloak (octets UTF-8).
 * `stepOffset` : décalage en périodes (Keycloak accepte ±1 par défaut).
 */
export function totp(secret: string, stepOffset = 0): string {
    const counter = Math.floor(Date.now() / 1000 / 30) + stepOffset;
    const message = Buffer.alloc(8);
    message.writeBigUInt64BE(BigInt(counter));
    const digest = createHmac("sha1", Buffer.from(secret, "utf8")).update(message).digest();
    const offset = digest[digest.length - 1] & 0x0f;
    const binary = digest.readUInt32BE(offset) & 0x7fffffff;
    return String(binary % 1_000_000).padStart(6, "0");
}

import { expect, test } from "./fixtures";
import { openAccount } from "./helpers";

const realm = "whiteprovider-altyssystems";
const accountPath = `/realms/${realm}/account/`;
const logoutPath = `/realms/${realm}/protocol/openid-connect/logout`;

test.beforeEach(async ({ page }) => {
    await openAccount(page, realm, "alice", "e2e-Collab-A-Password!");
    await expect(page.locator("#email")).toHaveValue("alice@whiteprovider.test");
});

test("espace compte : annulation puis déconnexion automatique après cinq secondes", async ({ page }) => {
    const accountMenu = page.getByTestId(/^(options|options-kebab)-toggle$/).filter({ visible: true });
    const dialog = page.getByRole("dialog", { name: "Déconnexion" });
    const cancel = dialog.getByRole("button", { name: "Annuler" });
    const logoutRequests: string[] = [];
    page.on("request", request => {
        if (new URL(request.url()).pathname === logoutPath) {
            logoutRequests.push(request.method());
        }
    });
    await page.clock.install();

    const openCountdown = async () => {
        await accountMenu.click();
        await page.getByRole("menuitem", { name: "Déconnexion" }).click();
        await expect(dialog.getByRole("timer")).toHaveText("Vous serez déconnecté dans 5 secondes.");
    };

    await openCountdown();
    await expect(cancel).toBeFocused();
    await page.clock.runFor(2000);
    await expect(dialog.getByRole("timer")).toHaveText("Vous serez déconnecté dans 3 secondes.");
    await cancel.click();
    await expect(dialog).toBeHidden();
    await page.clock.runFor(5000);
    expect(logoutRequests).toHaveLength(0);

    await openCountdown();
    await page.clock.runFor(5000);
    await expect(page.getByRole("button", { name: "Se connecter", exact: true })).toBeVisible();
    expect(logoutRequests).toHaveLength(1);
});

test("sans jeton de session : confirmation manuelle et annulation sans déconnexion", async ({ page }) => {
    await page.clock.install();
    await page.goto(logoutPath);
    await expect(page.getByRole("button", { name: "Se déconnecter", exact: true })).toBeVisible();
    await page.clock.runFor(5000);
    await expect(page.getByRole("button", { name: "Se déconnecter", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Annuler" }).click();
    await expect(page.getByRole("status")).toHaveText("Déconnexion annulée.");

    await page.goto(accountPath);
    await expect(page.locator("#email")).toHaveValue("alice@whiteprovider.test");
});

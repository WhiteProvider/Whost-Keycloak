import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KcPage } from "./keycloak-theme/kc.gen";
import { startUmami } from "./lib/umami";

const root = createRoot(document.getElementById("root")!);

if (window.kcContext !== undefined) {
    // Rendu dans Keycloak : `window.kcContext` est injecté par le template FreeMarker généré.
    if (window.kcContext.themeType === "login") {
        const { WP_UMAMI_SCRIPT_URL, WP_UMAMI_WEBSITE_ID } = window.kcContext.properties;
        startUmami(WP_UMAMI_SCRIPT_URL, WP_UMAMI_WEBSITE_ID);
    }
    root.render(
        <StrictMode>
            <KcPage kcContext={window.kcContext} />
        </StrictMode>
    );
} else if (import.meta.env.DEV) {
    // Prévisualisation locale (`npm run dev`) : éliminée du build de production.
    void import("./preview/PreviewApp").then(({ PreviewApp }) =>
        root.render(
            <StrictMode>
                <PreviewApp />
            </StrictMode>
        )
    );
} else {
    root.render(<h1>No Keycloak Context</h1>);
}

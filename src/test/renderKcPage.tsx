import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { DeepPartial } from "keycloakify/tools/DeepPartial";
import type { ThemeName } from "@/keycloak-theme/kc.gen";
import KcPage from "@/keycloak-theme/login/KcPage";
import type { KcContext } from "@/keycloak-theme/login/KcContext";
import {
    getPreviewKcContext,
    type LanguageTag,
    type PageId,
    type PreviewScenario
} from "@/keycloak-theme/login/mocks";

export async function renderKcContext<Context extends KcContext>(kcContext: Context) {
    const user = userEvent.setup();
    const result = render(<KcPage kcContext={kcContext} />);
    // Attend la fin du chargement des traductions et des pages chargées à la demande.
    await screen.findByRole("heading", { level: 1 }, { timeout: 5000 });
    return { ...result, user, kcContext };
}

export function renderPage<Page extends PageId>(params: {
    pageId: Page;
    themeName?: ThemeName;
    languageTag?: LanguageTag;
    scenario?: PreviewScenario;
    overrides?: DeepPartial<KcContext>;
}) {
    const kcContext = getPreviewKcContext({
        pageId: params.pageId,
        themeName: params.themeName ?? "Whost-Theme",
        languageTag: params.languageTag ?? "fr",
        scenario: params.scenario,
        overrides: params.overrides
    }) as Extract<KcContext, { pageId: Page }>;
    return renderKcContext(kcContext);
}

/**
 * Observe les soumissions de formulaire sans les exécuter (jsdom ne navigue pas).
 * L'écouteur est placé sur `window` pour s'exécuter après les gestionnaires React.
 */
export function captureSubmissions() {
    const submissions: { form: HTMLFormElement; submitter: HTMLElement | null; wasPrevented: boolean }[] = [];
    const listener = (event: Event) => {
        const submitEvent = event as SubmitEvent;
        submissions.push({
            form: submitEvent.target as HTMLFormElement,
            submitter: submitEvent.submitter,
            wasPrevented: submitEvent.defaultPrevented
        });
        submitEvent.preventDefault();
    };
    window.addEventListener("submit", listener);
    return { submissions, stop: () => window.removeEventListener("submit", listener) };
}

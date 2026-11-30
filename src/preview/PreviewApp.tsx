import { useState } from "react";
import { KcPage } from "@/keycloak-theme/kc.gen";
import { themeNames, type ThemeName } from "@/keycloak-theme/kc.gen";
import {
    getPreviewKcContext,
    PREVIEW_PAGES,
    PREVIEW_SCENARIOS,
    type LanguageTag,
    type PageId,
    type PreviewScenario
} from "@/keycloak-theme/login/mocks";

type PreviewState = {
    pageId: PageId;
    themeName: ThemeName;
    languageTag: LanguageTag;
    scenario: PreviewScenario;
};

function readState(): PreviewState {
    const params = new URLSearchParams(window.location.search);
    const pageId = params.get("page");
    const themeName = params.get("theme");
    const languageTag = params.get("lang");
    const scenario = params.get("scenario");
    return {
        pageId: PREVIEW_PAGES.some(page => page.pageId === pageId) ? (pageId as PageId) : "login.ftl",
        themeName: themeNames.includes(themeName as ThemeName) ? (themeName as ThemeName) : "wp-nexora",
        languageTag: languageTag === "en" ? "en" : "fr",
        scenario: PREVIEW_SCENARIOS.some(item => item.value === scenario)
            ? (scenario as PreviewScenario)
            : "default"
    };
}

function urlFor(state: PreviewState) {
    const params = new URLSearchParams({
        page: state.pageId,
        theme: state.themeName,
        lang: state.languageTag,
        scenario: state.scenario
    });
    return `${window.location.pathname}?${params.toString()}`;
}

/**
 * Outil de prévisualisation local (`npm run dev`), absent du build de production.
 * Chaque changement recharge la page pour repartir d'un état propre,
 * comme lors d'une vraie navigation Keycloak.
 */
export function PreviewApp() {
    const [state] = useState(readState);
    const [isToolbarOpen, setIsToolbarOpen] = useState(true);

    const kcContext = getPreviewKcContext({
        ...state,
        buildLanguageUrl: languageTag => urlFor({ ...state, languageTag })
    });

    const navigate = (patch: Partial<PreviewState>) => {
        window.location.assign(urlFor({ ...state, ...patch }));
    };

    const selectClass =
        "h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

    return (
        <>
            <KcPage kcContext={kcContext} />
            <div className="fixed bottom-3 start-1/2 z-50 -translate-x-1/2 font-sans">
                {isToolbarOpen ? (
                    <div
                        role="region"
                        aria-label="Outil de prévisualisation"
                        className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-300 bg-white/95 p-2 text-xs text-zinc-700 shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-zinc-950/95 dark:text-zinc-300"
                    >
                        <span className="px-1 font-semibold">Aperçu</span>
                        <select
                            aria-label="Thème"
                            className={selectClass}
                            value={state.themeName}
                            onChange={event => navigate({ themeName: event.target.value as ThemeName })}
                        >
                            {themeNames.map(themeName => (
                                <option key={themeName} value={themeName}>
                                    {themeName}
                                </option>
                            ))}
                        </select>
                        <select
                            aria-label="Page"
                            className={selectClass}
                            value={state.pageId}
                            onChange={event => navigate({ pageId: event.target.value as PageId })}
                        >
                            <optgroup label="Pages personnalisées">
                                {PREVIEW_PAGES.filter(page => page.custom).map(page => (
                                    <option key={page.pageId} value={page.pageId}>
                                        {page.label}
                                    </option>
                                ))}
                            </optgroup>
                            <optgroup label="Rendu de secours">
                                {PREVIEW_PAGES.filter(page => !page.custom).map(page => (
                                    <option key={page.pageId} value={page.pageId}>
                                        {page.label}
                                    </option>
                                ))}
                            </optgroup>
                        </select>
                        <select
                            aria-label="Scénario"
                            className={selectClass}
                            value={state.scenario}
                            onChange={event => navigate({ scenario: event.target.value as PreviewScenario })}
                        >
                            {PREVIEW_SCENARIOS.map(item => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <select
                            aria-label="Langue"
                            className={selectClass}
                            value={state.languageTag}
                            onChange={event => navigate({ languageTag: event.target.value as LanguageTag })}
                        >
                            <option value="fr">FR</option>
                            <option value="en">EN</option>
                        </select>
                        <button
                            type="button"
                            className="h-8 rounded-md px-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            onClick={() => setIsToolbarOpen(false)}
                        >
                            Masquer
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        className="rounded-full border border-zinc-300 bg-white/95 px-3 py-1.5 text-xs shadow-lg dark:border-zinc-700 dark:bg-zinc-950/95 dark:text-zinc-300"
                        onClick={() => setIsToolbarOpen(true)}
                    >
                        Aperçu
                    </button>
                )}
            </div>
        </>
    );
}

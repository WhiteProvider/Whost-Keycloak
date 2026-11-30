import { useContext } from "react";
import type { DeepPartial } from "keycloakify/tools/DeepPartial";
import type { KcContext } from "./KcContext";
import KcPage from "./KcPage";
import { getPreviewKcContext, type PageId, type PreviewScenario } from "./mocks";
import { StoryGlobalsContext } from "./storyGlobals";

/**
 * Rendu d'une page Keycloak dans Storybook, avec la marque et la langue
 * choisies dans la barre d'outils.
 */
export function KcPageStory(props: {
    pageId: PageId;
    scenario?: PreviewScenario;
    overrides?: DeepPartial<KcContext>;
}) {
    const { pageId, scenario, overrides } = props;
    const { themeName, languageTag } = useContext(StoryGlobalsContext);

    return (
        <KcPage kcContext={getPreviewKcContext({ pageId, themeName, languageTag, scenario, overrides })} />
    );
}

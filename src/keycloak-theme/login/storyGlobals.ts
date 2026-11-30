import { createContext } from "react";
import { themeNames, type ThemeName } from "../kc.gen";
import type { LanguageTag } from "./mocks";

/** Thème de la story et langue sélectionnée dans la barre d'outils Storybook. */
export const StoryGlobalsContext = createContext<{ themeName: ThemeName; languageTag: LanguageTag }>({
    themeName: themeNames[0],
    languageTag: "fr"
});

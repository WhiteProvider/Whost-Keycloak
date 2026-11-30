import { createContext } from "react";
import type { ThemeName } from "../kc.gen";
import type { LanguageTag } from "./mocks";

/** Marque et langue sélectionnées dans la barre d'outils Storybook. */
export const StoryGlobalsContext = createContext<{ themeName: ThemeName; languageTag: LanguageTag }>({
    themeName: "wp-nexora",
    languageTag: "fr"
});

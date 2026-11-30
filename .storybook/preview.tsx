import type { Preview } from "@storybook/react-vite";
import { BrandProvider } from "../src/components";
import { getBrand } from "../src/config";
import { themeNames, type ThemeName } from "../src/keycloak-theme/kc.gen";
import type { LanguageTag } from "../src/keycloak-theme/login/mocks";
import { StoryGlobalsContext } from "../src/keycloak-theme/login/storyGlobals";
import { COLOR_SCHEME_STORAGE_KEY } from "../src/lib/colorScheme";
import "../src/styles/index.css";

const preview: Preview = {
    globalTypes: {
        brand: {
            description: "Thème Keycloak (marque)",
            toolbar: { title: "Marque", icon: "paintbrush", items: [...themeNames], dynamicTitle: true }
        },
        locale: {
            description: "Langue",
            toolbar: {
                title: "Langue",
                icon: "globe",
                items: [
                    { value: "fr", title: "Français" },
                    { value: "en", title: "English" }
                ],
                dynamicTitle: true
            }
        },
        scheme: {
            description: "Apparence",
            toolbar: {
                title: "Apparence",
                icon: "mirror",
                items: [
                    { value: "light", title: "Clair" },
                    { value: "dark", title: "Sombre" },
                    { value: "system", title: "Système" }
                ],
                dynamicTitle: true
            }
        }
    },
    initialGlobals: {
        brand: "wp-nexora",
        locale: "fr",
        scheme: "light"
    },
    parameters: {
        layout: "fullscreen",
        controls: { expanded: true }
    },
    decorators: [
        (Story, context) => {
            const themeName = context.globals.brand as ThemeName;
            const languageTag = context.globals.locale as LanguageTag;
            const scheme = context.globals.scheme as string;

            // Lu au montage par useColorScheme (même mécanisme que le script de pré-chargement).
            window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);

            const story = (
                <StoryGlobalsContext.Provider value={{ themeName, languageTag }}>
                    <Story />
                </StoryGlobalsContext.Provider>
            );

            if (context.parameters.kcPage === true) {
                return <div key={`${themeName}-${languageTag}-${scheme}`}>{story}</div>;
            }

            return (
                <BrandProvider
                    key={`${themeName}-${scheme}`}
                    brand={getBrand(themeName)}
                    fallbackProductName="Client Démo"
                >
                    <div className="min-h-dvh bg-background p-8 text-foreground">{story}</div>
                </BrandProvider>
            );
        }
    ]
};

export default preview;

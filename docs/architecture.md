# Architecture

## Principe

Keycloakify compile une application React en thème Keycloak (templates FreeMarker + ressources statiques),
empaqueté dans un JAR. Keycloak sert la page, injecte le contexte (`window.kcContext` : URL d'action, messages,
champs du profil, fournisseurs d'identité…) et l'application React l'affiche. Les formulaires sont des
formulaires HTML natifs qui postent vers les URL fournies par Keycloak : aucune logique d'authentification
n'est réimplémentée.

```
Navigateur ──GET──▶ Keycloak (login-actions/…) ──▶ template FreeMarker + kcContext
                                                    │
                                                    ▼
                                    React : KcPage → BrandProvider → Page
                                                    │
Navigateur ──POST (formulaire natif, url.loginAction, champs/hidden Keycloak)──▶ Keycloak
```

## Un JAR pour Whost-Theme

`vite.config.ts` enregistre `Whost-Theme` pour la connexion, l’espace compte et les e-mails.
Keycloakify écrit le JAR dans `dist_keycloak/whiteprovider-identity-theme.jar`.
Choisir `Whost-Theme` dans les réglages du realm.

## Extensions Keycloak

Les extensions Java 17 dans `keycloak-extensions/` sont copiées dans l'image et chargées par
`e2e/start-keycloak.sh`.

**Code par e-mail** (`keycloak-extensions/email-code`, JAR `whiteprovider-email-code.jar`) : étape de flux
_Email Code Form (WhiteProvider)_, second facteur par défaut des comptes sans OTP ni clé de sécurité. Elle
affiche la page `wp-login-email-code.ftl` (`src/keycloak-theme/login/pages/LoginEmailCode.tsx`, avec un
rendu de secours dans le JAR de l'extension pour un thème qui ne la connaît pas) et envoie le modèle d'e-mail
`wp-email-code.ftl`. Activation et réglages : [keycloak.md](keycloak.md#second-facteur-par-e-mail-extension).

**Turnstile** (`keycloak-extensions/turnstile`, JAR
`whiteprovider-turnstile.jar` copié dans l'image). Il étend les étapes natives _Username Password Form_ et
du formulaire d'inscription : il transmet la clé de site au thème (`kcContext.wpTurnstileSiteKey`), qui
affiche le widget (`src/keycloak-theme/login/Turnstile.tsx`), puis vérifie le jeton reçu auprès de
Cloudflare avant de laisser Keycloak poursuivre. Activation par flux d'authentification, détails dans
[keycloak.md](keycloak.md#cloudflare-turnstile-connexion-et-inscription).

**Session navigateur** (`keycloak-extensions/browser-session`, JAR `whiteprovider-browser-session.jar`) :
active le cookie de session persistant de Keycloak après l'authentification. Les durées et l'activation
se règlent dans [chaque realm](keycloak.md#connexion-persistante). Une seconde action, activable par
realm, affiche brièvement un [écran de transition](keycloak.md#écran-de-transition-sso) lors d'une
reconnexion SSO interactive.

## Arborescence

```
src/
├── assets/brands/<marque>/        Logos SVG (clair / sombre)
├── components/                    Design system (Storybook) — voir docs/design-system.md
│   └── icons.tsx                  Icônes Lucide (taille 1em, aria-hidden)
├── config/
│   ├── brand.types.ts             Type BrandConfig (couleurs, logo, typographie, liens, support…)
│   └── index.ts                   getBrand(themeName) + thème de secours
├── themes/                        Configuration Whost et registre
│   └── whiteprovider.ts
├── account-branding/              Marque appliquée à l'espace compte (variables PatternFly, logo)
├── keycloak-theme/
│   ├── kc.gen.tsx                 Généré par Keycloakify (ne pas modifier)
│   ├── .gitignore                 Géré par Keycloakify : fichiers recopiés et fichiers personnalisés
│   ├── account/                   Espace compte (@keycloakify/keycloak-account-ui), recopié au postinstall ;
│   │                              seuls KcPage.tsx et root/Header.tsx sont personnalisés et versionnés
│   ├── email/                     E-mails natifs (@keycloakify/email-native) ; personnalisés :
│   │                              html/template.ftl (gabarit de marque) et theme.properties (parent=base)
│   ├── shared/                    Code partagé de l'espace compte (PatternFly, keycloak-ui-shared), recopié
│   └── login/
│       ├── KcPage.tsx             Aiguillage des pages + rendu de secours (DefaultPage)
│       ├── Template.tsx           Gabarit commun (useInitialize, messages, « autre méthode »…)
│       ├── i18n.ts                Traductions FR/EN, textes de marque par thème
│       ├── UserProfileFormFields.tsx
│       ├── fallbackClasses.ts     Classes du design system pour les pages non personnalisées
│       ├── mocks.ts               Contextes simulés (aperçu, Storybook, tests)
│       └── pages/                 Pages personnalisées
├── lib/                           Mode clair/sombre, anti double-soumission, utilitaires
├── preview/                       Outil d'aperçu local (exclu du build de production)
└── styles/index.css               Jetons de design (variables CSS) + Tailwind
public/keycloak-theme/login/early-color-scheme.js   Applique le mode sombre avant le rendu
e2e/                               Playwright + realms de test + Keycloak jetable
```

## Configuration d'un thème (`BrandConfig`)

| Champ                                        | Rôle                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `productName`, `productSubtitle`             | Nom affiché (`undefined` : nom d'affichage du realm)                            |
| `logo` (`light`, `dark`, `includesWordmark`) | Logo et variante sombre                                                         |
| `colors.light` / `colors.dark`               | Couleurs primaire / secondaire et leur texte                                    |
| `typography.family`                          | `inter` (embarquée, aucun CDN) ou `system`                                      |
| `background`                                 | `plain`, `grid`, `glow` ou image                                                |
| `layout`                                     | `centered` ou `split` (panneau de marque sur grand écran)                       |
| `colorScheme`                                | Mode par défaut (`light`/`dark`/`system`) et sélecteur visible ou non           |
| `radius`                                     | Rayon des composants                                                            |
| `legalLinks`, `organizations` / `support`    | Menu « Aide et informations » du pied de page : support, sites, pages légales   |
| `featuredIdentityProvider`                   | Alias du fournisseur mis en avant (affiché seulement s'il existe dans le realm) |
| `showSecurityNotice`, `showPoweredBy`        | Préférences d'affichage                                                         |

Les **textes** (titre d'accueil, description, libellé du bouton SSO…) sont dans `i18n.ts`, par thème et par
langue, pour rester traduisibles et vérifiés à la compilation.

## Pages

**Personnalisées** (réécrites depuis les composants Keycloakify officiels, mêmes `id`, `name`, champs cachés
et actions) : `login`, `login-username`, `login-password`, `register`, `login-reset-password`,
`login-update-password`, `login-verify-email`, `login-config-totp`, `login-otp`, `webauthn-authenticate`,
`webauthn-register`, `login-passkeys-conditional-authenticate`, `login-update-profile`, `update-email`,
`idp-review-user-profile`, `login-idp-link-confirm`, `login-idp-link-email`, `select-authenticator`,
`logout-confirm`, `terms`, `delete-credential`, `login-page-expired`, `info`, `error`.

Correspondance avec les besoins : actions requises (`login-update-password`, `login-update-profile`,
`login-config-totp`, `webauthn-register`, `login-verify-email`, `terms`, `update-email`), session expirée
(`login-page-expired`), erreur d'authentification (`error`), connexion IdP et liaison de compte
(`idp-review-user-profile`, `login-idp-link-confirm`, `login-idp-link-email`).

**Rendu de secours** : toutes les autres pages (codes de récupération, consentement OAuth, device flow,
organisations, X.509, pages ajoutées par les futures versions de Keycloak) utilisent `DefaultPage` de
Keycloakify, habillé par notre gabarit et `fallbackClasses.ts`. Elles restent fonctionnelles et cohérentes.

## Ajuster la marque

La configuration de Whost se trouve dans `src/themes/whiteprovider.ts`. Les textes de connexion
sont dans `src/keycloak-theme/login/i18n.ts` et la mise en page des e-mails dans
`src/keycloak-theme/email/html/template.ftl`.

## Développement

- Textes visibles : uniquement via `i18n.ts` (`msg` / `msgStr`), jamais en dur.
- Couleurs : uniquement via les jetons (`bg-primary`, `text-foreground-muted`…).
- Nouvelle page : partir de `node_modules/keycloakify/src/login/pages/<Page>.tsx`, conserver `id`, `name`,
  champs cachés, actions et hooks `useScript`, puis l'ajouter à `KcPage.tsx` et `PREVIEW_PAGES`.
- HTML venant du serveur : uniquement via `<SanitizedHtml>` (règle ESLint).

### Prévisualisation

`npm run dev` ouvre l'aperçu pour choisir la page, le scénario (nominal, erreurs, plusieurs fournisseurs SSO, clés
d'accès, utilisateur identifié, action initiée par l'application) et langue. L'état est dans l'URL :

```
http://localhost:5173/?page=register.ftl&lang=fr&scenario=error
```

## Tests

| Niveau            | Commande                                       | Contenu                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitaires / rendu | `npm test`                                     | Contrats des formulaires (action, `name`, champs cachés, boutons à valeur), validation, erreurs, XSS, toutes les pages de Whost-Theme, FR/EN, axe-core                                                                                                                                                                                                                                                                |
| Bout en bout      | `npm run e2e:keycloak` puis `npm run test:e2e` | Keycloak 26.8.2 réel, bureau + mobile : connexion, erreurs, inscription, mot de passe oublié, mise à jour du mot de passe, OTP (configuration et connexion), enregistrement WebAuthn (authentificateur virtuel), fédération OIDC vers WhiteProvider, langue, mode sombre, absence de ressource tierce, espace compte (marque, profil, page « Connexion »), e-mails capturés par un SMTP de test local (`e2e/smtp.ts`) |
| Compilation       | `npm run build-keycloak-theme`                 | JAR généré et inspecté                                                                                                                                                                                                                                                                                                                                                                                                |
| Image Docker      | CI (`docker` job)                              | Construction de l'image à chaque PR                                                                                                                                                                                                                                                                                                                                                                                   |

Realms et comptes de test (`e2e/realms/`, données fictives, instance locale uniquement) :

| Realm                        | Thème         | Comptes                                                                                                                                    |
| ---------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `workspace-e2e`              | `Whost-Theme` | `bob` (nominal), `carol` (mot de passe à changer), `dave` (OTP à configurer), `erin` (OTP configuré), `frank` (clé WebAuthn à enregistrer) |
| `whiteprovider-altyssystems` | `Whost-Theme` | `alice` ; client `e2e-workspace-broker` utilisé par le fournisseur `whiteprovider` de `workspace-e2e`                                      |

Les tests `@mutation` modifient la base de test : relancer `npm run e2e:keycloak` (base recréée) avant
une nouvelle exécution complète. Les realms de test configurent un SMTP sur `127.0.0.1:2525`, ouvert par les
tests eux-mêmes ; les utilisateurs importés reçoivent explicitement `default-roles-<realm>` (l'import JSON ne
l'attribue pas, et l'espace compte en a besoin).

Si le navigateur headless ne rafraîchit pas l'affichage (clics bloqués sur « stable »), utiliser le Chromium
complet : `PLAYWRIGHT_CHANNEL=chromium npm run test:e2e`.

**Vérifications manuelles** (instance Keycloak réelle nécessaire) : voir la liste dans
[keycloak.md](keycloak.md#vérifications-manuelles-après-activation).

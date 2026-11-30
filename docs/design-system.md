# Design system

Inspiré de la sobriété de Linear, Vercel et Stripe, sans en reprendre les éléments : surfaces neutres,
une couleur de marque, typographie dense et lisible, mouvements discrets. Tous les composants sont
documentés dans Storybook (`npm run storybook`, barres « Marque », « Langue », « Apparence »).

## Jetons

Définis en variables CSS dans `src/styles/index.css` (clair dans `:root`, sombre dans `.dark`) et exposés
à Tailwind via `@theme inline` (`bg-surface`, `text-foreground-muted`, `border-border-strong`…).

| Famille     | Jetons                                                                       |
| ----------- | ---------------------------------------------------------------------------- |
| Surfaces    | `background`, `surface`, `surface-muted`, `surface-hover`                    |
| Bordures    | `border`, `border-strong`, `input`, `ring` (anneau de focus)                 |
| Texte       | `foreground`, `foreground-muted`, `foreground-subtle`                        |
| Marque      | `primary`, `primary-foreground`, `secondary`, `secondary-foreground`         |
| États       | `danger`, `warning`, `success`, `info` + `-surface` et `-border` pour chacun |
| Forme       | `--wp-radius` (thème : `sm` 6 px, `md` 10 px, `lg` 14 px), `shadow-card`     |
| Typographie | `--wp-font-sans` (thème : Inter embarquée ou police système)                 |

Les valeurs de marque (`--brand-primary-light`, `--brand-primary-dark`…, `--wp-radius`, `--wp-font-sans`)
sont injectées par `BrandProvider` via le CSSOM (`style.setProperty`), compatible avec une CSP stricte.

## Composants (`src/components/`)

| Composant                                                         | Usage                                                             |
| ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| `AuthLayout`, `AuthCard`, `AuthFooter`                            | Mise en page (centrée ou « split »), carte, pied de page (menu)   |
| `BrandLogo`, `BrandProvider`                                      | Logo clair/sombre ou monogramme, injection des jetons de marque   |
| `PrimaryButton`, `SecondaryButton`, `GhostButton`, `DangerButton` | Boutons, état de chargement (`aria-busy`)                         |
| `SocialLoginButton`                                               | Bouton de fournisseur d'identité (URL fournie par Keycloak)       |
| `FormField`, `PasswordField`, `Checkbox`, `FieldError`            | Champs natifs, erreurs reliées (`aria-describedby`)               |
| `AlertMessage`, `SecurityNotice`, `LoadingIndicator`              | Messages Keycloak, encart anti-hameçonnage, indicateur            |
| `TextLink`, `Divider`                                             | Liens, séparateur « ou »                                          |
| `ThemeSwitcher`, `LanguageSwitcher`                               | Clair / système / sombre ; langues fournies par Keycloak          |
| `SanitizedHtml`                                                   | Seul point d'affichage de HTML serveur (assaini par `kcSanitize`) |

Icônes : [Lucide](https://lucide.dev) (`lucide-react`), réexportées dans `src/components/icons.tsx` avec une
taille relative au texte (`1em`) et un trait unifié. Elles sont décoratives (`aria-hidden`) : le sens est
toujours porté par un texte.

## États

| État          | Traitement                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| Chargement    | Bouton avec indicateur et `aria-busy` ; double soumission bloquée par `useSubmitGuard`               |
| Erreur        | Message global (`AlertMessage`) + erreur par champ, `aria-invalid`, texte assaini venant de Keycloak |
| Désactivé     | Uniquement pour les boutons sans `name`/`value` (ex. inscription incomplète), opacité réduite        |
| Succès / info | `AlertMessage` (variantes `success`, `info`, `warning`)                                              |
| Focus         | Anneau visible (`ring`) sur tous les éléments interactifs, navigation clavier complète               |

Les boutons portant une action Keycloak (`name`/`value`) ne sont jamais désactivés pendant l'envoi : un
bouton `disabled` est exclu des données soumises.

## Modes clair / sombre / système

- Par défaut : préférence du système (`prefers-color-scheme`), configurable par thème (`colorScheme.default`).
- Choix manuel mémorisé dans `localStorage` (seule donnée stockée par le thème).
- `early-color-scheme.js` (script externe servi par Keycloak) applique la classe `dark` avant le rendu de React :
  aucun flash.

## Responsive

Mobile d'abord. Carte pleine largeur sur mobile, centrée sur tablette, mise en page « split » (panneau de
marque à gauche, `<aside>`) sur grand écran pour les thèmes qui l'activent. Cibles tactiles ≥ 40 px.
Les tests Playwright tournent en bureau et en mobile (Pixel 7).

## Accessibilité (WCAG 2.2 AA)

- Structure : lien d'évitement, `main`, un seul `h1` par page, landmarks (`aside`, `footer`, `nav`).
- Formulaires : libellés explicites, champs requis indiqués, erreurs reliées et annoncées (`aria-live`).
- Mot de passe : bouton afficher/masquer avec libellé fixe et `aria-pressed`.
- Contrastes : couleurs de marque choisies pour un contraste AA sur leur fond ; vérifiés dans Storybook (addon a11y).
- Tests automatiques axe-core sur les pages principales, dans les trois thèmes.
- Langue du document (`lang`) fournie par Keycloak.

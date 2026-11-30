# Whost-Keycloak

Thèmes Keycloak (connexion, espace compte, e-mails) pour toutes les applications hébergées par
**WhiteProvider / Altys Systems**. React 18 (imposé par l'espace compte
Keycloakify), TypeScript strict, [Keycloakify](https://docs.keycloakify.dev) 11,
Tailwind CSS 4, Lucide, Vite 7, Docker, GitHub Actions, GHCR.

| NEXORA — clair                                           | NEXORA — sombre                                            |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| ![NEXORA, mode clair](docs/screenshots/nexora-clair.png) | ![NEXORA, mode sombre](docs/screenshots/nexora-sombre.png) |

| WhiteProvider — mise en page « split »                     | NEXORA — mobile                                      |
| ---------------------------------------------------------- | ---------------------------------------------------- |
| ![WhiteProvider](docs/screenshots/whiteprovider-clair.png) | ![NEXORA mobile](docs/screenshots/nexora-mobile.png) |

| NEXORA — espace compte                                              | NEXORA — e-mail de réinitialisation                                   |
| ------------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![NEXORA, espace compte](docs/screenshots/nexora-espace-compte.png) | ![NEXORA, e-mail](docs/screenshots/nexora-email-reinitialisation.png) |

NEXORA — inscription (Keycloak 26.1.5 réel) : [docs/screenshots/nexora-inscription.png](docs/screenshots/nexora-inscription.png)

Le projet **personnalise uniquement les interfaces**. Sessions, jetons OAuth/OIDC, validation des mots de passe,
MFA, clés d'accès, récupération de compte, autorisations et fédération restent entièrement gérés par Keycloak.
Aucune donnée (base, realms, utilisateurs, fédération) n'est modifiée par ce dépôt.

L’image prend en charge PostgreSQL et MariaDB. Voir la [configuration de la base](docs/coolify.md#base-de-données).

## Thèmes

Un seul JAR contient trois thèmes, chacun avec les types **Login**, **Account** et **Email** ; chaque realm
choisit le sien dans la console d'administration (_Realm settings → Themes_). Pas de thème **Admin** pour
l'instant (voir [docs/keycloak.md](docs/keycloak.md#console-dadministration-admin-theme)).

| Thème Keycloak     | Realm prévu                  | Identité                                                          |
| ------------------ | ---------------------------- | ----------------------------------------------------------------- |
| `wp-nexora`        | `nexora`                     | NEXORA ERP, premium minimaliste, « Continuer avec WhiteProvider » |
| `wp-whiteprovider` | `whiteprovider-altyssystems` | WhiteProvider / Altys Systems, corporate                          |
| `wp-generic`       | tout autre realm             | Neutre, nom d'affichage du realm                                  |

Le rendu dépend du thème choisi (`kcContext.themeName`), jamais du nom du realm.

## Démarrage rapide

Prérequis : Node.js ≥ 20.19 (22 recommandé). Pour compiler le JAR : Java ≥ 17 et Maven ≥ 3.6.

```bash
npm ci
npm run dev                    # aperçu local : http://localhost:5173 (thème, page, scénario, langue)
npm run storybook              # catalogue des composants et des pages : http://localhost:6006
```

## Commandes

| Commande                                           | Rôle                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`                                      | Aperçu local avec contextes Keycloak simulés                                 |
| `npm run storybook`                                | Storybook (marque, langue, apparence, addon accessibilité)                   |
| `npm run typecheck`                                | TypeScript strict (application + configuration + e2e)                        |
| `npm run lint` / `npm run format`                  | ESLint / Prettier                                                            |
| `npm test`                                         | Tests Vitest (contrats Keycloak, pages, i18n, axe-core)                      |
| `npm run build`                                    | `tsc` + `vite build`                                                         |
| `npm run build-keycloak-theme`                     | Build complet + JAR de thèmes dans `dist_keycloak/`                          |
| `npm run e2e:keycloak`                             | Keycloak 26.8.2 jetable sur http://localhost:8089 (realms de test)           |
| `mvn -f keycloak-extensions/<nom>/pom.xml package` | Extensions Keycloak (`turnstile`, `email-code`), requises par `e2e:keycloak` |
| `npm run test:e2e`                                 | Playwright (bureau + mobile) contre ce Keycloak                              |

Toujours utiliser `npm run build-keycloak-theme` : `keycloakify build` seul réutilise un `dist/` existant.

## Documentation

| Document                                         | Contenu                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md)     | Structure, multi-thèmes, pages, ajout d'un thème ou d'un client, développement, tests |
| [docs/design-system.md](docs/design-system.md)   | Jetons, composants, états, modes clair/sombre, responsive, accessibilité              |
| [docs/keycloak.md](docs/keycloak.md)             | Compilation, activation par realm, langues, fédération, MFA e-mail, passkeys, API     |
| [docs/coolify.md](docs/coolify.md)               | Déploiement de l'image dans le service Coolify existant                               |
| [docs/github-actions.md](docs/github-actions.md) | CI, publication GHCR `ghcr.io/OWNER/whiteprovider-identity:VERSION`                   |
| [docs/security.md](docs/security.md)             | Exigences de sécurité et leur mise en œuvre                                           |
| [docs/rollback.md](docs/rollback.md)             | Sauvegardes, retour arrière, risques de migration du schéma                           |

## Déploiement

La [CI](docs/github-actions.md) construit l’image à la publication d’une release. Le [guide Coolify](docs/coolify.md)
décrit les variables de déploiement et le montage du certificat de base. Le [guide de mise à niveau](docs/keycloak.md#montée-de-version-de-keycloak)
décrit les vérifications à effectuer avant de changer de version de Keycloak.

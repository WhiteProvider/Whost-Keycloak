# Whost-Keycloak

Whost-Keycloak regroupe trois thèmes de **connexion, d’espace compte et d’e-mails** dans un seul JAR
Keycloak. L’image Docker ajoute deux extensions facultatives pour le code de vérification par e-mail
et la protection anti-robots avec Cloudflare Turnstile. Le projet cible **Keycloak 26.8.2**.

| Thème              | Identité                                             |
| ------------------ | ---------------------------------------------------- |
| `wp-nexora`        | NEXORA ERP                                           |
| `wp-whiteprovider` | WhiteProvider et Altys Systems                       |
| `wp-generic`       | Thème neutre qui reprend le nom d’affichage du realm |

Les interfaces sont disponibles en français et en anglais, avec les modes clair, sombre et système.
Keycloak gère les sessions, les mots de passe, la fédération d’identité et les clés d’accès.

## Aperçu

| Connexion NEXORA                                       | Connexion WhiteProvider                                              |
| ------------------------------------------------------ | -------------------------------------------------------------------- |
| ![Connexion NEXORA](docs/screenshots/nexora-clair.png) | ![Connexion WhiteProvider](docs/screenshots/whiteprovider-clair.png) |

| Espace compte NEXORA                                                      | E-mail de réinitialisation NEXORA                                                 |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Profil dans l’espace compte](docs/screenshots/nexora-espace-compte.png) | ![E-mail de réinitialisation](docs/screenshots/nexora-email-reinitialisation.png) |

Voir aussi les aperçus en [mode sombre](docs/screenshots/nexora-sombre.png), sur
[mobile](docs/screenshots/nexora-mobile.png) et à l’[inscription](docs/screenshots/nexora-inscription.png).

## Démarrage rapide

Utiliser Node.js 22, la version employée par la CI.

```bash
git clone https://github.com/WhiteProvider/Whost-Keycloak.git
cd Whost-Keycloak
npm ci
npm run dev
```

Ouvrir <http://localhost:5173> pour prévisualiser les écrans avec des données de démonstration.
`npm run storybook` lance le catalogue des composants sur <http://localhost:6006>.

## Installer les thèmes

Avec Java 21 et Maven, compiler le JAR depuis la racine du projet.

```bash
npm run build-keycloak-theme
```

Installer `dist_keycloak/whiteprovider-identity-theme.jar` dans le dossier `providers/` de Keycloak,
puis reconstruire et redémarrer le serveur. Dans la console, ouvrir **Realm settings → Themes** pour
choisir le thème de connexion, de compte et d’e-mails. [Guide Keycloak](docs/keycloak.md)

## Validation de bout en bout

Une fois les dépendances npm installées, compiler les JAR et démarrer l’instance Keycloak de test.

```bash
npm run build-keycloak-theme
mvn -B -f keycloak-extensions/turnstile/pom.xml package
mvn -B -f keycloak-extensions/email-code/pom.xml package
npx playwright install chromium
npm run e2e:keycloak
```

Quand Keycloak répond sur <http://localhost:8089>, exécuter `npm run test:e2e` dans un second terminal.
Sur Linux, ajouter `--with-deps` à la commande d’installation de Chromium si les bibliothèques système
manquent.

Pour les vérifications rapides, lancer `npm run typecheck`, `npm run lint` et `npm test`.

## Déploiement Docker et Coolify

L’image Docker intègre Keycloak, le JAR des thèmes et les deux extensions. Elle prend en charge
PostgreSQL et MariaDB. GitHub Actions construit l’image à chaque pull request et à chaque push sur
`main`. La publication sur GHCR se déclenche à la publication d’une release GitHub.

Pour déployer, renseigner l’image et les paramètres de la base dans Coolify. Umami est facultatif et
s’active avec `WP_UMAMI_SCRIPT_URL` et `WP_UMAMI_WEBSITE_ID`.

- [Déploiement Coolify, connexion à la base et Umami](docs/coolify.md)
- [CI et publication de l’image sur GHCR](docs/github-actions.md)
- [Sauvegarde et retour arrière](docs/rollback.md)

## Documentation technique

- [Architecture et ajout d’un thème](docs/architecture.md)
- [Composants et design system](docs/design-system.md)
- [Authentification, données et sécurité](docs/security.md)

# Whost-Keycloak

**Whost-Theme** personnalise la connexion, l’espace compte et les e-mails de Keycloak 26.8.2
avec l’identité WhiteProvider et Altys Systems. Le thème propose le français et l’anglais,
avec les modes clair, sombre et système. Les e-mails reprennent la mise en page transactionnelle
de Brasserie Hoa avec les logos WhiteProvider et Altys Systems.

L’image Docker intègre aussi le code de connexion par e-mail, la protection anti-robots avec Cloudflare
Turnstile et la [connexion persistante avec 90 jours d’inactivité](docs/keycloak.md#connexion-persistante).

## Aperçu

| Connexion                                                            | E-mail de réinitialisation                                         |
| -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Page de connexion Whost](docs/screenshots/whiteprovider-clair.png) | ![E-mail Whost](docs/screenshots/whost-email-reinitialisation.png) |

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

## Installer Whost-Theme

Avec Java 21 et Maven, compiler le JAR depuis la racine du projet.

```bash
npm run build-keycloak-theme
```

Installer `dist_keycloak/whiteprovider-identity-theme.jar` dans le dossier `providers/` de Keycloak,
puis reconstruire et redémarrer le serveur. Dans la console, ouvrir **Realm settings → Themes** pour
sélectionner `Whost-Theme` pour **Login theme**, **Account theme** et **Email theme**. [Guide Keycloak](docs/keycloak.md)

## Validation de bout en bout

Une fois les dépendances npm installées, compiler les JAR et démarrer l’instance Keycloak de test.

```bash
npm run build-keycloak-theme
mvn -B -f keycloak-extensions/turnstile/pom.xml package
mvn -B -f keycloak-extensions/email-code/pom.xml package
mvn -B -f keycloak-extensions/browser-session/pom.xml package
npx playwright install chromium
npm run e2e:keycloak
```

Quand Keycloak répond sur <http://localhost:8089>, exécuter `npm run test:e2e` dans un second terminal.
Sur Linux, ajouter `--with-deps` à la commande d’installation de Chromium si les bibliothèques système
manquent.

Pour les vérifications rapides, lancer `npm run typecheck`, `npm run lint` et `npm test`.

## Déploiement Docker et Coolify

L’image Docker intègre Keycloak, le JAR du thème et les extensions. Elle prend en charge
PostgreSQL et MariaDB. GitHub Actions construit l’image à chaque pull request et à chaque push sur
`main`. La publication sur GHCR se déclenche à la publication d’une release GitHub.

Pour déployer, renseigner l’image et les paramètres de la base dans Coolify. Umami est facultatif et
s’active avec `WP_UMAMI_SCRIPT_URL` et `WP_UMAMI_WEBSITE_ID`.

- [Déploiement Coolify, connexion à la base et Umami](docs/coolify.md)
- [CI et publication de l’image sur GHCR](docs/github-actions.md)
- [Sauvegarde et retour arrière](docs/rollback.md)

## Documentation technique

- [Architecture et configuration du thème](docs/architecture.md)
- [Composants et design system](docs/design-system.md)
- [Authentification, données et sécurité](docs/security.md)

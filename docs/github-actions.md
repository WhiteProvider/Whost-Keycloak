# GitHub Actions et GHCR

Workflow : [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).

## Déclencheurs et jobs

| Événement              | `checks` | `e2e` | `docker` (build sans push) | `publish` (GHCR) |
| ---------------------- | :------: | :---: | :------------------------: | :--------------: |
| Pull request           |    ✓     |   ✓   |             ✓              |                  |
| Push sur `main`        |    ✓     |   ✓   |             ✓              |                  |
| Release GitHub publiée |    ✓     |   ✓   |                            |        ✓         |
| Relance par tag        |    ✓     |   ✓   |                            |        ✓         |

- **checks** : `npm ci`, `typecheck`, `lint`, `prettier --check`, `npm test`, `build-keycloak-theme`, liste des
  JAR produits, artefact `keycloak-theme-jar`.
- **e2e** : Keycloak 26.8.2 jetable (`e2e/start-keycloak.sh`, base H2, realms de test) avec le JAR de
  `checks`, puis Playwright (bureau + mobile). Rapport et logs Keycloak en artefact en cas d'échec.
- **docker** : construction complète de l'image (`linux/amd64`) pour détecter toute régression du Dockerfile.
- **publish** : construit et publie l'image, uniquement si `checks` et `e2e` ont réussi.

**Aucun déploiement** : la CI ne contacte ni Coolify ni le serveur. La mise en production reste manuelle
([coolify.md](coolify.md)).

## Image publiée

```
ghcr.io/OWNER/whost-keycloak:VERSION
```

- `OWNER` = `github.repository_owner` (mis en minuscules par `docker/metadata-action`).
- `VERSION` suit le format `AAAA.MM.VERSION`. Le compteur commence à 1 chaque mois. Le tag
  `2027.01.1` garde son zéro initial dans la version de l’image. Le préfixe `v` est facultatif.
- Pas de tag `latest` ni de tag flottant : chaque déploiement référence une version immuable.
- Plateforme `linux/amd64`.

## Permissions

- Niveau workflow : `contents: read`.
- Job `publish` uniquement : `contents: read`, `packages: write`.
- Authentification GHCR par le `GITHUB_TOKEN` éphémère du workflow. **Aucun jeton personnel** n'est
  nécessaire ni stocké dans le dépôt.

## Publier une version

1. Fusionner les changements sur `main` (CI verte).
2. Dans **Releases**, créer le tag sur `main`, par exemple `2026.11.1`, puis publier la release.
3. Suivre le workflow : `checks`, `e2e`, puis `publish`.
4. Vérifier l’image dans le paquet `whost-keycloak` de l’organisation.

Pour relancer la publication d’une release existante, ouvrir **Actions → CI → Run workflow** sur
`main` et renseigner `release_tag`. Les tests et la construction utilisent le commit du tag.

GitHub crée le paquet **privé** lors de sa première publication. Pour le déploiement, deux accès sont possibles.

- le rendre public (_Package settings → Change visibility_) si l'image ne contient rien de confidentiel
  (c'est le cas : thèmes et Keycloak officiel, aucun secret) ;
- ou le garder privé et, sur le serveur, `docker login ghcr.io` avec un jeton en lecture seule
  (`read:packages`) d'un compte technique.

Pour lier le paquet au dépôt (droits hérités) : _Package settings → Manage Actions access_ → ajouter le dépôt
avec le rôle _Write_ si la publication est refusée.

## Construire et publier manuellement (dépannage)

```bash
docker build --platform linux/amd64 --build-arg THEME_VERSION=2026.11.1 \
  -t ghcr.io/OWNER/whost-keycloak:2026.11.1 .
docker push ghcr.io/OWNER/whost-keycloak:2026.11.1
```

Arguments de build disponibles :

| Argument                   | Défaut     | Rôle                                         |
| -------------------------- | ---------- | -------------------------------------------- |
| `KEYCLOAK_VERSION`         | `26.8.2`   | Image de base (jamais `latest`)              |
| `KEYCLOAK_DB`              | `postgres` | `kc.sh build --db` (`postgres` ou `mariadb`) |
| `KEYCLOAK_HEALTH_ENABLED`  | `true`     | `--health-enabled` (port 9000)               |
| `KEYCLOAK_METRICS_ENABLED` | `false`    | `--metrics-enabled`                          |
| `KEYCLOAK_FEATURES`        | _(vide)_   | `--features` (virgules)                      |
| `THEME_VERSION`            | `1.3.0`    | Version du JAR et label OCI                  |

`KEYCLOAK_DB` ne fait qu'optimiser le démarrage : avec `command: ["start"]`, l'image démarre aussi sur
l'autre base (reconstruction automatique). Image dédiée à MariaDB :
`docker build --build-arg KEYCLOAK_DB=mariadb --build-arg THEME_VERSION=2026.11.1 -t ghcr.io/OWNER/whost-keycloak:2026.11.1-mariadb .`

Préfixe `KEYCLOAK_` et non `KC_` : pendant le build, les arguments deviennent des variables d'environnement
et Keycloak interprète toute variable `KC_*`.

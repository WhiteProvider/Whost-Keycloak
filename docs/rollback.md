# Sauvegarde et retour arrière

Priorité : conserver la base (MariaDB ou PostgreSQL), les realms, les utilisateurs et la configuration OIDC
existante. Le thème ne modifie aucune donnée ; seul le changement de **version de Keycloak** peut modifier le
schéma de la base. Changer de base (MariaDB ↔ PostgreSQL) : [coolify.md](coolify.md#base-de-données).

## Avant tout changement

1. **Compose d'origine** : copier le contenu complet de _Edit Compose File_ du service Keycloak dans un
   fichier daté conservé hors du serveur, et noter le tag d'image (`quay.io/keycloak/keycloak:26.1`).
2. **Base MariaDB** : sauvegarde complète de la base Keycloak par l'administrateur de la base
   (ex. `mariadb-dump --single-transaction --routines --triggers "$KC_DB_NAME" > keycloak-AAAA-MM-JJ.sql`
   exécuté depuis une machine autorisée, mot de passe saisi de façon interactive, jamais dans un script versionné).
   Vérifier que la sauvegarde est lisible et stockée hors du serveur.
   **Base PostgreSQL** : sauvegarde gérée par OVHcloud (_Backups_ de la base, avec restauration à un instant
   donné), et/ou `pg_dump --format=custom` de la base Keycloak dans les mêmes conditions.
3. **Volume** `keycloak-data` : ne jamais le supprimer ni le recréer. Aucune procédure de ce dépôt ne le touche.

## Scénarios de retour arrière

Du plus léger au plus lourd.

### 1. Désactiver le thème sur un realm (immédiat, sans redéploiement)

_Realm settings → Themes_ : **Login theme** → `keycloak`, **Account theme** → `keycloak.v3`,
**Email theme** → `keycloak`. Les utilisateurs retrouvent les écrans Keycloak standard. Chaque type se
désactive indépendamment.

### 2. Revenir à une version précédente de l'image personnalisée

Dans _Edit Compose File_, remettre le tag précédent (ex. `ghcr.io/OWNER/whiteprovider-identity:1.0.0`),
enregistrer, redéployer. Seulement entre images de la même version de Keycloak : aucune incidence sur la base.
Les images 1.0.0 et 1.1.0 embarquent Keycloak 26.1.5, les 1.2.0 et 1.3.0 Keycloak 26.8.0 : revenir de 1.2.0
ou 1.3.0 à 1.1.0 relève du scénario 4. Avec PostgreSQL en `sslmode=verify-full`, vérifier que le CA est disponible au chemin indiqué dans l’URL JDBC.

### 3. Revenir à l'image officielle d'origine

1. Remettre les thèmes standard (scénario 1) sur **tous** les realms qui utilisent `Whost-Theme`
   (sinon Keycloak ne trouvera plus le thème après le retour à l'image officielle et utilisera le thème par défaut
   en journalisant une erreur).
2. Restaurer le Compose d'origine sauvegardé (ou remettre `image: quay.io/keycloak/keycloak:26.1`).
3. Redéployer, vérifier le statut `healthy` et la connexion.

Base, realms, utilisateurs, clients et fédération restent intacts : seule l'image change.

### 4. Après une montée de version de Keycloak (migration de schéma)

Keycloak ne sait pas annuler une migration de schéma : l'ancienne version ne peut pas démarrer sur une base
migrée. Si la nouvelle version doit être abandonnée :

1. Arrêter le service Keycloak dans Coolify.
2. Faire **restaurer la sauvegarde de la base** prise juste avant la montée de version (par l'administrateur de
   la base ; toute donnée créée depuis — utilisateurs, sessions, changements de mot de passe — sera perdue).
3. Restaurer le Compose et l'image de l'ancienne version, redéployer.

C'est pourquoi la sauvegarde de la base et une répétition sur une copie sont obligatoires avant toute montée
de version ([keycloak.md](keycloak.md#montée-de-version-de-keycloak)).

## Risques liés au schéma de la base

| Changement                               | Migration de schéma   | Retour arrière                               |
| ---------------------------------------- | --------------------- | -------------------------------------------- |
| Thème seul (même version de Keycloak)    | Non                   | Image précédente                             |
| Correctif (26.1.x → 26.1.y)              | En général non        | Image précédente (sauvegarde par précaution) |
| Version mineure ou majeure (26.1 → 26.8) | **Oui, irréversible** | Restauration de la sauvegarde de la base     |

## Interdits

Ne jamais supprimer de volume, réinitialiser la base, supprimer ou recréer un realm, modifier des tables à la
main, ni modifier les fournisseurs d'identité dans le cadre d'un retour arrière.

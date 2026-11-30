# Déploiement Coolify

Le [Compose d’exemple](../docker-compose.coolify.yml) configure Keycloak avec une base externe.
Pour un service existant, garder son Compose actif et adapter les changements nécessaires à partir
de l’exemple. Sauvegarder la base et la configuration avant de modifier le service.
Voir la [procédure de retour arrière](rollback.md).

## Variables de déploiement

Renseigner dans Coolify `KEYCLOAK_IMAGE` avec une référence GHCR versionnée.
Configurer le domaine du service, le compte d’amorçage, et les variables suivantes pour la base.

| Variable         | Rôle                                                       |
| ---------------- | ---------------------------------------------------------- |
| `KC_DB`          | Pilote Keycloak, `postgres` par défaut ou `mariadb`        |
| `KC_DB_URL`      | URL JDBC de la base, sans identifiants                     |
| `KC_DB_USERNAME` | Compte de la base                                          |
| `KC_DB_PASSWORD` | Mot de passe fourni par les variables sensibles de Coolify |

Conserver le réseau, les volumes, le domaine et les options du service en place. Le modèle route
le port HTTP 8080 via le proxy inverse et utilise le port de management 9000 pour la sonde interne.

Les variables `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET` et `TURNSTILE_HOSTNAMES` sont utilisées par
les [flux Turnstile](keycloak.md#cloudflare-turnstile-connexion-et-inscription). Définir le secret
comme variable sensible d’exécution.

## Base de données

Configurez TLS et la vérification du nom d’hôte selon le pilote JDBC. Pour PostgreSQL, une URL
d’exemple est `jdbc:postgresql://db.example.test:5432/keycloak?sslmode=verify-full&sslrootcert=/opt/keycloak/conf/db-ca.pem`.

Si l’URL référence un CA, montez le fichier du fournisseur dans le service Coolify en lecture seule
au chemin exact indiqué par `sslrootcert`. Les nouvelles images utilisent ce montage à la place
d’un certificat embarqué. Pour un service existant, monter le CA avant de changer d’image.
Si PostgreSQL utilise un schéma personnalisé, ajouter `KC_DB_SCHEMA` au Compose local.

### Changer de moteur de base

Une base vide ne reprend aucun realm ni utilisateur de la base d’origine. Préparer une sauvegarde,
puis répéter l’export et l’import Keycloak sur des bases de test avec la même version du serveur.
Effectuer la migration en maintenance et conserver les exports dans un emplacement privé. Ils
peuvent contenir des identifiants, des secrets et des empreintes de mots de passe.
Les sessions en cours ne sont pas transférées.

## Mesure d’audience

La mesure d’audience Umami des pages de connexion est facultative. Pour l’activer, définir en variables
d’exécution `WP_UMAMI_SCRIPT_URL` (URL HTTPS du script) et `WP_UMAMI_WEBSITE_ID`. Ces paramètres sont visibles par
le navigateur et doivent contenir uniquement les URL et identifiants publics des traceurs.
Autoriser les domaines configurés dans la CSP du realm si nécessaire.

## Vérifications après déploiement

1. Vérifier la sonde `/health/ready` sur le réseau interne et les logs de démarrage.
2. Vérifier que les documents OIDC des realms et la console sont accessibles aux utilisateurs autorisés.
3. Tester la connexion, la récupération de compte et la fédération avant d’activer les thèmes.
4. En cas de problème, suivre la [procédure de retour arrière](rollback.md).

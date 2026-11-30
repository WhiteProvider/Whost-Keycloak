# Sécurité

Principe : **Keycloak reste seul responsable de l'authentification.** Le thème n'est qu'une interface :
il affiche le contexte fourni par Keycloak et soumet des formulaires natifs vers les URL de Keycloak.

## Ce que le thème ne fait pas

- Aucun flux OAuth/OIDC codé à la main, aucun serveur OAuth, aucun échange de jetons.
- Aucune réimplémentation : validation des mots de passe, sessions, jetons, MFA, passkeys, récupération de
  compte, autorisations restent dans Keycloak.
- Aucun appel à l'Admin API, aucun accès à la base de données (PostgreSQL ou MariaDB).
- Aucun secret (client secret, mot de passe de base, jeton) dans le code, l'image ou le navigateur.
- Aucune association de comptes sur la seule adresse e-mail.

## Mise en œuvre

| Exigence                   | Mise en œuvre                                                                                                                                                                                                                                                                                                                    |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Flux d'authentification    | Formulaires postés vers `url.loginAction`, `url.registrationAction`… Boutons SSO : `social.providers[].loginUrl` fourni par Keycloak.                                                                                                                                                                                            |
| Secrets                    | Coolify fournit les identifiants de la base en variables sensibles. Keycloak et le service client conservent les secrets OIDC.                                                                                                                                                                                                   |
| Connexion à la base        | PostgreSQL en TLS `sslmode=verify-full` avec CA fourni au déploiement et vérification du nom d’hôte. Voir [la configuration de la base](coolify.md#base-de-données).                                                                                                                                                             |
| XSS                        | Tout HTML serveur passe par `kcSanitize` (`<SanitizedHtml>`). ESLint interdit `dangerouslySetInnerHTML` ailleurs. React échappe le reste.                                                                                                                                                                                        |
| Injections                 | Aucune construction de requête ou d'URL d'action côté client ; valeurs du contexte affichées comme texte.                                                                                                                                                                                                                        |
| Mots de passe              | Champs natifs jamais lus, copiés ni stockés. Seule la préférence d'apparence est en `localStorage`.                                                                                                                                                                                                                              |
| Jetons / logs              | Aucun `console.*` dans le code de production (vérifié) ; aucun jeton n'est manipulé par le thème.                                                                                                                                                                                                                                |
| MFA                        | Pages OTP/WebAuthn basées sur les scripts officiels (`useScript`) ; chaque étape est validée côté serveur, rien n'est contournable.                                                                                                                                                                                              |
| Code par e-mail            | Extension serveur : code aléatoire (`SecureRandom`) gardé dans la session de connexion, jamais dans la page ni les logs ; comparaison à temps constant ; expiration, essais et envois limités ; codes faux comptés par la détection de force brute ; adresse masquée à l'écran. Réservé aux comptes sans OTP ni clé de sécurité. |
| Mots de passe (politique)  | 12 à 128 caractères, sans l'identifiant ni l'adresse e-mail, pas l'un des 3 derniers ; ni règles de composition ni expiration (NIST SP 800-63B). Appliquée par Keycloak.                                                                                                                                                         |
| Alertes de sécurité        | Écouteur `email` : e-mail à l'utilisateur après changement de mot de passe ou d'identifiant (OTP, passkey) ; échecs de connexion exclus (`LOGIN_ERROR`) pour éviter l'inondation d'une boîte.                                                                                                                                    |
| Session navigateur         | Cookie persistant émis par Keycloak. La session expire après 90 jours d'inactivité et reste révocable depuis le realm ou l'espace compte. La durée absolue est de 3 650 jours.                                                                                                                                                   |
| API d'administration       | Client de service confidentiel par application, rôles `realm-management` minimaux, jamais `realm-admin` ni `master` ; secret uniquement dans Keycloak et le gestionnaire de secrets de l'application.                                                                                                                            |
| WebAuthn / passkeys        | Formulaires cachés (`clientDataJSON`, `authenticatorData`, `signature`, `credentialId`, `userHandle`…) identiques à Keycloak.                                                                                                                                                                                                    |
| CSRF / paramètres          | Formulaires natifs ; champs cachés et paramètres conservés (`session_code`, `tryAnotherWay`, `totpSecret`, `selectedCredentialId`…).                                                                                                                                                                                             |
| Boutons à valeur           | Jamais désactivés pendant l'envoi (leur `name`/`value` disparaîtrait) ; double soumission bloquée par `useSubmitGuard`.                                                                                                                                                                                                          |
| Erreurs Keycloak           | Messages globaux et par champ affichés (assainis), reliés aux champs ; aucune erreur masquée ou réécrite.                                                                                                                                                                                                                        |
| CSP                        | Aucun style en ligne généré (variables via CSSOM), mode sombre précoce en script externe, police embarquée.                                                                                                                                                                                                                      |
| Scripts tiers / CDN        | Umami est facultatif sur la connexion. Cloudflare Turnstile est chargé sur les formulaires qui l’activent. Keycloak sert les ressources de l’espace compte.                                                                                                                                                                      |
| Turnstile                  | Clé de site seule transmise au navigateur ; clé secrète en variable Coolify (`TURNSTILE_SECRET`), jamais dans l'image ni les logs. Jeton vérifié par Keycloak (Siteverify : succès, nom d'hôte, action), refus en cas de doute ou d'indisponibilité.                                                                             |
| Mesure d'audience          | Umami reçoit le nom d’hôte et le chemin. Les paramètres de l’URL, son fragment et le référent sont exclus. Voir [les variables de déploiement](coolify.md#mesure-daudience).                                                                                                                                                     |
| Liaison de comptes         | Jamais automatique : `login-idp-link-confirm` exige une action explicite ; recommandations _First broker login_ dans [keycloak.md](keycloak.md#liaison-de-comptes).                                                                                                                                                              |
| Autorisations applicatives | Non concernées : le thème n'intervient qu'avant l'émission des jetons.                                                                                                                                                                                                                                                           |
| Espace compte              | Code de l'espace compte officiel (fork Keycloakify) : client public `account-console` + PKCE via `oidc-spa` (DPoP en mode `auto`, `browserRuntimeFreeze`), API Account REST uniquement, comme le thème natif. Seuls le logo et les styles changent (`src/account-branding/`).                                                    |
| E-mails                    | Keycloak assainit le contenu natif (`kcSanitize`) et FreeMarker échappe les valeurs du gabarit. Les logos sont servis par Keycloak à des URL communes à tous les destinataires.                                                                                                                                                  |

## Image et déploiement

- Image de base officielle `quay.io/keycloak/keycloak`, version épinglée (jamais `latest`), utilisateur non root (`1000`).
- Aucune variable d'exécution figée dans l'image : base, hostname, proxy et compte d'amorçage viennent du Compose.
- Ports : aucun port publié ; 8080 routé par Traefik, management 9000 interne.
- HTTPS terminé sur le proxy inverse, `KC_PROXY_HEADERS=xforwarded`, `KC_HOSTNAME` public.
- CI : `GITHUB_TOKEN` avec permissions minimales, aucun jeton personnel, aucun déploiement automatique.

## Protection anti-robots (configuration, hors thème)

Trois niveaux complémentaires. **Cloudflare Turnstile** sur la connexion et l'inscription : extension
Keycloak avec vérification serveur de chaque jeton, activée par flux ; procédure dans
[keycloak.md](keycloak.md#cloudflare-turnstile-connexion-et-inscription). Un widget seulement affiché par
le thème ne protégerait rien : c'est Keycloak qui refuse le formulaire sans jeton valide. Les deux autres
niveaux, sans code :

**1. Keycloak : détection de force brute** (par realm, _Realm settings → Security defenses → Brute force
detection_) — protège chaque compte, quelle que soit l'adresse IP :

| Réglage                        | Valeur              |
| ------------------------------ | ------------------- |
| Brute force mode               | Lockout temporarily |
| Max login failures             | 5                   |
| Wait increment                 | 5 minutes           |
| Max wait                       | 30 minutes          |
| Failure reset time             | 12 hours            |
| Quick login check milliseconds | 1000                |
| Minimum quick login wait       | 1 minute            |

Blocage **temporaire** uniquement (un blocage permanent permettrait à un tiers de bloquer un collègue en
connaissant son identifiant). Déblocage manuel : _Users → utilisateur → Unlock_.

**2. Cloudflare** : régler la limitation de débit et le défi d’inscription selon le trafic de
l’instance. Garder les règles actives, les seuils et les exceptions dans la configuration privée
du déploiement.

À ne pas faire : _Bot Fight Mode_ ou _Under Attack_ sur tout le domaine, ni défi sur
`/protocol/openid-connect/token`, `/certs`, `/.well-known/`, `/broker/` ou l'API de l'espace compte
(`/account/`) : ces adresses sont appelées par les applications et par JavaScript, un défi y casserait les
connexions.

## Signaler un problème

Ne jamais publier d'identifiant, de mot de passe ou de secret dans une issue, un commit ou un log de CI.

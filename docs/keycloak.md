# Keycloak

## Compilation du thème

```bash
npm run build-keycloak-theme
ls -la dist_keycloak/*.jar
```

1. `tsc` + `vite build` produisent `dist/` ;
2. `keycloakify build` génère les templates FreeMarker et empaquette le JAR avec Maven (Java ≥ 17).

Le JAR contient `Whost-Theme` pour les types `login`, `account` et `email`.

Fichier produit (vérifié) : `dist_keycloak/whiteprovider-identity-theme.jar`. Son nom vient de
`keycloakVersionTargets` dans `vite.config.ts` :

```ts
keycloakVersionTargets: { "22-to-25": false, "all-other-versions": "whiteprovider-identity-theme.jar" }
```

Un seul JAR, pour Keycloak 26 et au-delà. Le Dockerfile, la CI et `e2e/start-keycloak.sh` prennent tous les
`dist_keycloak/*.jar` sans supposer de nom. La version du thème vient de `THEME_VERSION` (défaut `1.3.0`,
version de la release en CI).

Installation (faite par l'image Docker) : JAR dans `/opt/keycloak/providers/`, puis `kc.sh build`.

## Activation dans un realm

Dans la console d’administration, sélectionner le realm à personnaliser.

1. Ouvrir **Realm settings → Themes** et sélectionner `Whost-Theme` dans **Login theme**,
   **Account theme** et **Email theme**.
2. Dans **Realm settings → Localization**, activer l’internationalisation, autoriser `fr` et `en`
   et sélectionner `fr` comme langue par défaut si nécessaire.
3. Enregistrer et tester en navigation privée.

Le nouveau JAR enregistre le thème sous `Whost-Theme`. Lors d’une mise à jour, modifier les trois
sélections de chaque realm qui utilisait un ancien nom. Dans `master`, suivre le réglage de
connexion ci-dessous.

### Pages d'erreur hors realm (`master`)

Dans un realm, les erreurs (« Page non trouvée », lien expiré, client inconnu…) utilisent déjà le thème de
connexion du realm. Hors realm (adresse inconnue comme `/resources/…`, realm inexistant) et pour la
connexion à la console d'administration, Keycloak utilise le thème du realm **`master`** : sans réglage,
c'est le design Keycloak (« We are sorry… Page not found »).

Dans `master` : _Realm settings → Themes → Login theme_ = `Whost-Theme`, puis _Localization_ :
_Internationalization_ activé, `fr` et `en`, défaut `fr`. Ne pas changer l'Account ni l'Email theme de
`master`. La console d'administration elle-même garde le design Keycloak (thème Admin non fourni).
Testé localement : connexion administrateur fonctionnelle. Retour arrière : Login theme = `keycloak`. En
dernier recours, si la connexion à `master` devenait impossible :
`kc.sh bootstrap-admin user` (Keycloak arrêté), puis remettre `keycloak`.

### Realm unique et Organizations

Tout peut tenir dans `whiteprovider-altyssystems` avec les _Organizations_ de Keycloak : le thème se
choisit **par realm** (pas par organisation), donc `Whost-Theme` (logos WhiteProvider et Altys Systems)
s'applique à tous les utilisateurs. Les écrans liés aux organisations restent natifs et habillés : choix de
l'organisation à la connexion (rendu de secours), section « Organisations » de l'espace compte et e-mail
d'invitation. Le champ _Display name_ du realm n'est pas affiché par ce thème (nom défini dans
`src/themes/whiteprovider.ts`).

Seuls les paramètres de thème (et la localisation) changent : aucun utilisateur, client, flux ou
fournisseur d'identité n'est modifié. Désactivation immédiate : remettre `keycloak` (connexion, e-mails)
ou `keycloak.v3` (espace compte).

### Espace compte (`Account theme`)

Fork Keycloakify de l'espace compte officiel (« Single-Page », PatternFly 5), paquet
`@keycloakify/keycloak-account-ui` **26.7** (`~260700`) : la version 26.8 n'existe pas encore, la plus proche
inférieure est utilisée pour ne jamais appeler d'API absente du serveur. Authentification par `oidc-spa`
(client `account-console`, PKCE, DPoP en mode `auto`). Toutes les fonctions natives sont conservées
(informations personnelles, mot de passe, OTP, passkeys, sessions, comptes liés, applications).
Le thème adapte l'en-tête, la navigation, le profil et les composants de l'espace compte à l’identité Whost,
sur ordinateur et mobile, en modes clair et sombre (`src/account-branding/`).
Les polices, icônes et logos sont servis par Keycloak depuis le JAR. Le menu affiche les initiales du compte.
L'espace compte n'affiche que les types d'identifiants proposés par les flux du realm (ex. passkeys).

### E-mails (`Email theme`)

Les modèles FreeMarker conservent le texte, les traductions et les liens d’action de Keycloak.
Le gabarit HTML Whost reprend la mise en page transactionnelle de Brasserie Hoa avec un liseré doré,
un pied de page sombre et un encadré pour les codes. Keycloak sert les mêmes logos
WhiteProvider et Altys Systems que l’écran de connexion. Les versions texte restent disponibles.
Le thème hérite de `base` pour les modèles fournis par Keycloak. Configurer le serveur SMTP du
realm dans **Realm settings → Email**.

### Console d'administration (`Admin theme`)

Non fournie. `@keycloakify/keycloak-admin-ui` doit correspondre exactement à la version du serveur
(26.8.0) : à reconsidérer une fois cette version publiée.

## Cloudflare Turnstile (connexion et inscription)

Extension Keycloak fournie dans l'image (`keycloak-extensions/turnstile`, JAR
`whiteprovider-turnstile.jar`) : le widget s'affiche dans les formulaires du thème et **Keycloak vérifie
chaque jeton auprès de Cloudflare (Siteverify)** avant de traiter l'identifiant et le mot de passe. Elle
n'agit que dans les flux où elle est ajoutée : l'installer ne change rien tant qu'aucun flux n'est lié.

| Étape de flux                                        | Rôle                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| _Username Password Form + Turnstile (WhiteProvider)_ | Remplace _Username Password Form_ (flux _browser_). Même comportement natif, plus la vérification Turnstile. |
| _Turnstile (WhiteProvider)_                          | Étape du formulaire d'inscription (flux _registration_), comme reCAPTCHA.                                    |

Vérifications côté serveur : succès, nom d'hôte attendu (`TURNSTILE_HOSTNAMES`), action (`login` ou
`register`), jeton à usage unique. Un échec Turnstile n'est pas compté comme un échec de mot de passe
(détection de force brute) ; l'identifiant saisi est conservé, le mot de passe jamais. La CSP `frame-src`
est complétée par `https://challenges.cloudflare.com` sur ces seules pages. **Fermé par défaut** : si
Cloudflare est injoignable ou si la configuration manque, la connexion est refusée (message dans le
journal Keycloak).

**Procédure (production, à faire manuellement, dans cet ordre) :**

1. Cloudflare → _Turnstile_ → _Add widget_ : nom « WhiteProvider Identity », hostname
   `auth.example.test`, mode _Managed_, pré-autorisation désactivée.
2. Coolify → service Keycloak → _Environment Variables_ : `TURNSTILE_SITE_KEY` (clé de site),
   `TURNSTILE_SECRET` (clé secrète, saisie uniquement dans Coolify : jamais dans un commit, un ticket ou
   une discussion), `TURNSTILE_HOSTNAMES=auth.example.test`. Ne pas cocher _Build variable_.
3. Déployer l'image 1.1.0 (ou plus récente) et redémarrer.
4. Realm `whiteprovider-altyssystems` → _Authentication_, garder une session administrateur ouverte dans
   un autre onglet :
    - flux `browser` → _Action → Duplicate_ (« browser turnstile ») ; dans la sous-étape _forms_, ajouter
      l'étape _Username Password Form + Turnstile (WhiteProvider)_ en **Required**, la placer à la position
      de _Username Password Form_ puis supprimer ce dernier ; _Action → Bind flow → Browser flow_ ;
    - flux `registration` → _Duplicate_ (« registration turnstile ») ; dans _registration form_, ajouter
      _Turnstile (WhiteProvider)_ en **Required** (laisser reCAPTCHA désactivé) ; _Bind flow →
      Registration flow_.
5. Tester dans une fenêtre privée : widget visible, connexion et inscription fonctionnelles.

Jamais sur le realm `master` (accès d'administration). Retour arrière immédiat : relier les flux
d'origine `browser` et `registration` (_Bind flow_) ; les copies peuvent rester. Le mot de passe oublié
n'a pas de widget : il reste couvert par la limite de débit Cloudflare ([security.md](security.md)).
Une CSP plus stricte ajoutée au realm doit autoriser `https://challenges.cloudflare.com` (`script-src`,
`frame-src`).

Testé localement avec les clés de test Cloudflare (`e2e/turnstile.spec.ts`) : widget dans le formulaire,
connexion, refus sans jeton, refus par Siteverify, inscription, realm sans Turnstile inchangé.

## Exemple de fédération vers WhiteProvider

Dans le realm de test `workspace-e2e`, le fournisseur d’identité `whiteprovider` pointe vers
`whiteprovider-altyssystems` avec le client OIDC `e2e-workspace-broker`. `Whost-Theme` affiche
le nom et le lien de connexion fournis par Keycloak.

### Liaison de comptes

Le thème n'associe jamais de compte automatiquement : c'est le flux _First broker login_ du realm qui héberge le fournisseur
qui décide. Recommandations (à vérifier, **sans modifier la fédération existante** si elle est conforme) :

- pas d'étape _Automatically set existing user_ ;
- conserver _Confirm link existing account_ suivi d'une ré-authentification (mot de passe ou e-mail) ;
- _Trust email_ désactivé sur le fournisseur, sauf si le realm central garantit la vérification des e-mails.

## MFA, WebAuthn, passkeys

- **OTP** : pages `login-config-totp` et `login-otp` (champ caché `totpSecret`, sélection d'appareil
  `selectedCredentialId` conservés). Activer via l'action requise _Configure OTP_ ou la politique du realm.
- **WebAuthn** : `webauthn-register` et `webauthn-authenticate` exécutent les scripts officiels de Keycloak
  (`useScript` Keycloakify). Activer via l'action requise _Webauthn Register_ et un flux qui inclut
  _WebAuthn Authenticator_.
- **Passkeys** : `login-passkeys-conditional-authenticate` (et l'autoremplissage conditionnel de la page de
  connexion). En 26.8, la fonctionnalité `passkeys` est activée par défaut (plus besoin de `--features`) ;
  l'authentificateur séparé _Passkeys conditional UI_ est déprécié. Activation : voir ci-dessous.
- **Code par e-mail** : extension `keycloak-extensions/email-code`, voir ci-dessous.

Les procédures suivantes visent le realm `whiteprovider-altyssystems`. Elles demandent l'image **1.2.0**
(Keycloak 26.8.0, extension de code e-mail incluse) : la production en 26.1 n'a ni l'extension ni l'étape
_Condition - credential_. Rien n'est appliqué par le dépôt ; garder une session administrateur ouverte dans
un autre onglet pendant les modifications de flux. Jamais sur le realm `master`.

Configuration de référence, testée de bout en bout : `e2e/realms/mfa-email.json` (flux `wp-browser-2fa`) et
`e2e/realms/whiteprovider-altyssystems.json` ; tests dans `e2e/mfa-email.spec.ts`.

### Second facteur par e-mail (extension)

Extension fournie dans l'image (`whiteprovider-email-code.jar`), étape de flux _Email Code Form
(WhiteProvider)_. C'est le **second facteur par défaut** : elle ne s'applique qu'aux comptes qui ont une
adresse e-mail et n'ont configuré **ni application OTP ni clé de sécurité** ; les autres gardent leur méthode.
Un compte sans adresse e-mail n'a pas de second facteur (le profil utilisateur par défaut lui demande son
adresse ; le code s'appliquera à la connexion suivante).

Fonctionnement : code de 6 chiffres envoyé à l'adresse du compte (masquée à l'écran : `g•••a@domaine`),
gardé côté serveur dans la session de connexion, valable 5 minutes, 5 essais, renvoi possible après
30 secondes, 5 envois au plus par connexion. Recharger la page ne renvoie pas d'e-mail. Chaque code faux
compte comme un échec pour la détection de force brute du realm. Ces valeurs se règlent par la roue dentée
de l'étape (longueur 6 à 8, validité 1 à 15 minutes, essais 1 à 10, délai de renvoi 0 à 300 secondes,
envois 1 à 10). E-mail aux couleurs de la marque (modèle `wp-email-code.ftl`, français et anglais).

**Procédure (production, manuelle) :**

1. _Realm settings → Email_ : SMTP configuré, _Test connection_ réussi (sans SMTP, aucun code ne part et la
   connexion des comptes concernés échoue avec « Impossible d'envoyer le code »).
2. _Realm settings → Security defenses → Brute force detection_ : activée (recommandé).
3. _Authentication_ : sur le flux de navigateur actuellement lié (`browser`, ou `browser turnstile` si
   Turnstile est actif), _Action → Duplicate_ (« browser 2fa ») ; dans la copie :
    - sous-flux conditionnel OTP (_… Browser - Conditional OTP_ ou _… Conditional 2FA_) : garder
      _Condition - user configured_ et _OTP Form_ en **Alternative**, ajouter _WebAuthn Authenticator_ en
      **Alternative** ;
    - dans le sous-flux _forms_, **après** le précédent, _Add sub-flow_ « email code » (_Generic_) en
      **Conditional** ; à l'intérieur : _Condition - user configured_ (**Required**) puis _Email Code Form
      (WhiteProvider)_ (**Alternative**).
4. _Action → Bind flow → Browser flow_.
5. Tester en fenêtre privée : compte sans OTP → page « Vérification par e-mail » et code reçu ; compte avec
   OTP → code de l'application, sans lien « Essayer une autre méthode » vers l'e-mail.

L'étape doit rester **seule dans son sous-flux** : placée à côté de l'OTP, Keycloak la proposerait aussi aux
comptes OTP dans « Essayer une autre méthode » (et l'erreur suivrait). Retour arrière immédiat : relier
l'ancien flux (_Bind flow_). Le code e-mail est moins sûr qu'une application OTP ou une passkey (il dépend
de la boîte mail) : il sert de minimum pour tous, les comptes sensibles gardent une application ou une clé.

### Passkeys

1. _Authentication → Policies → Webauthn Passwordless Policy_ : _Enable passkeys_ activé (laisser les autres
   valeurs par défaut). La page de connexion affiche alors « Se connecter avec une clé d'accès » et propose
   les passkeys enregistrées dans le champ identifiant (autoremplissage).
2. _Authentication → Required actions_ : _Webauthn Register Passwordless_ activé. Chaque utilisateur ajoute
   sa passkey depuis l'espace compte (_Connexion → Passkey_), ou l'administrateur ajoute l'action requise
   au compte (_Users → … → Required user actions_).
3. Pour qu'une connexion par passkey ne redemande pas de second facteur (une passkey vaut déjà deux
   facteurs) : dans **chacun** des deux sous-flux conditionnels du flux « browser 2fa » (OTP et code
   e-mail), ajouter _Condition - credential_ en **Required**, configurée avec _Credentials_ =
   `webauthn-passwordless` et _Included_ désactivé. Les realms créés en 26.8 l'ont déjà ; ceux venant de
   26.1 non.

Une connexion par mot de passe d'un compte qui a une passkey demande toujours un second facteur (code e-mail
si ni OTP ni clé de sécurité).

### Connexion persistante

Déployer l'image contenant `whiteprovider-browser-session.jar` et le thème mis à jour. Pour chaque realm
qui utilise `Whost-Theme`, effectuer les réglages suivants une fois dans la console d'administration.

1. Dans _Realm settings → Login_, activer _Remember me_. Keycloak utilise ce réglage pour le cookie
   persistant. Le thème retire la case « Se souvenir de moi » de l'écran de connexion.
2. Dans _Realm settings → Sessions_, régler _SSO Session Idle Remember Me_ sur **90 jours**
   (`7776000` secondes) et _SSO Session Max Remember Me_ sur **3 650 jours** (`315360000` secondes).
   Keycloak exige une durée maximale pour la session. Un maximum de 3 650 jours laisse le délai
   d'inactivité de 90 jours s'appliquer en usage courant. Garder les valeurs SSO standard au plus
   à ces durées, car Keycloak applique la plus grande valeur de chaque paire aux sessions persistantes.
3. Dans _Authentication → Required actions_, choisir _Register_ et ajouter
   _Persistent Browser Session (WhiteProvider)_. Garder _Enabled_ activé et _Default action_ désactivé.
   Le fournisseur applique la persistance automatiquement après l'authentification, sans écran supplémentaire.

Les 90 jours repartent à chaque utilisation de la session SSO ou renouvellement de jeton accepté par
Keycloak. Lors d'une nouvelle autorisation SSO dans le navigateur, Keycloak réémet aussi le cookie.
Le navigateur peut plafonner la durée du cookie à partir de sa dernière émission.

La déconnexion ou la révocation dans _Sessions_ ferme la session. Supprimer les cookies coupe l'accès
automatique dans le navigateur. Une application avec sa propre expiration peut demander une nouvelle
autorisation et réutiliser la session Keycloak tant qu'elle est valide.

### Écran de transition SSO

Sur un realm qui utilise `Whost-Theme`, déployer l'image avec le thème et l'extension
`whiteprovider-browser-session.jar` mis à jour. Dans _Authentication → Required actions_, choisir
_Register_ puis _SSO Sign-In Transition (WhiteProvider)_. Garder _Enabled_ activé et _Default action_
désactivé.

Quand Keycloak réutilise une session pour une demande interactive OpenID Connect de type `code`, le
thème affiche « Connexion en cours… » pendant environ 1,5 seconde. Il poursuit ensuite le flux de
l'application avec le formulaire Keycloak natif. Le bouton « Continuer maintenant » permet de passer
cette attente. Les demandes silencieuses (`prompt=none`) et les consoles Keycloak continuent leur
flux habituel. La transition peut être activée indépendamment de la connexion persistante.

### Mot de passe oublié

1. _Realm settings → Email_ : SMTP configuré (voir plus haut).
2. _Realm settings → Login_ : _Forgot password_ activé. Le lien « Mot de passe oublié ? » apparaît sur la
   page de connexion.

Parcours : identifiant ou adresse → e-mail avec un lien à usage unique (valable 5 minutes par défaut,
_Realm settings → Tokens → Forgot password_ pour l'allonger) → nouveau mot de passe, soumis à la politique
ci-dessous, avec la case « Déconnecter mes autres appareils ». Keycloak affiche le même message que le
compte existe ou non (pas de découverte des comptes). Un compte avec application OTP doit encore saisir
son code après le lien (étape _Conditional OTP_ du flux _reset credentials_, à laisser en place).

### Politique de mot de passe

_Authentication → Policies → Password policy_ → _Add policy_, puis _Save_ :

| Règle                   | Valeur | Raison                                            |
| ----------------------- | ------ | ------------------------------------------------- |
| _Minimum length_        | 12     | La longueur protège mieux que les règles de casse |
| _Maximum length_        | 128    | Laisse passer les phrases de passe                |
| _Not contains username_ | —      | Ni l'identifiant, ni une variante qui le contient |
| _Not email_             | —      | Différent de l'adresse e-mail                     |
| _Not recently used_     | 3      | Pas de retour à l'un des 3 derniers mots de passe |

Pas de règles « majuscule + chiffre + caractère spécial » ni d'expiration périodique (NIST SP 800-63B :
elles poussent vers des mots de passe prévisibles). La politique
s'applique au **prochain** changement de mot de passe : les mots de passe existants restent valides. Le
message de Keycloak (« Mot de passe invalide : longueur minimale requise de 12. »…) s'affiche sur la page
de nouveau mot de passe.

### Alertes de sécurité par e-mail

Keycloak prévient l'utilisateur (adresse **vérifiée** uniquement) après : changement de mot de passe,
ajout ou suppression d'une application OTP, ajout ou suppression d'un autre identifiant (passkey, clé de
sécurité). Les e-mails sont ceux de Keycloak, traduits, avec l'en-tête et le pied de page de la marque.

1. Variable Coolify (déjà dans `docker-compose.coolify.yml`) :
   `KC_SPI_EVENTS_LISTENER__EMAIL__EXCLUDE_EVENTS=LOGIN_ERROR`. Sans elle, chaque échec de connexion
   (mot de passe ou code e-mail faux) enverrait un e-mail : n'importe qui connaissant un identifiant pourrait
   inonder la boîte de la personne.
2. _Realm settings → Events → Event listeners_ : ajouter `email` (garder `jboss-logging`), _Save_.

Retour arrière : retirer `email` de la liste.

### API REST d'administration (client de service)

L'API REST d'administration de Keycloak est toujours active (`/admin/realms/<realm>/…`) ; il n'y a rien à
« allumer », il faut un client autorisé. Pour une application serveur :

1. _Clients → Create client_ : _OpenID Connect_, _Client ID_ `example-admin-client` ;
   _Client authentication_ **On** ; cocher uniquement _Service accounts roles_ (ni _Standard flow_ ni
   _Direct access grants_).
2. _Service accounts roles → Assign role → Filter by clients_ : rôles `realm-management` strictement
   nécessaires, par exemple `view-users` et `query-users` (lecture), `manage-users` seulement pour créer ou
   modifier des comptes. Jamais `realm-admin`, jamais de client de service dans `master`.
3. _Client scopes → Add client scope_ : ajouter `kc-admin-api` en **Default** (requis depuis 26.8.2).
   Pour les clients de service existants, le faire après la migration et demander un nouveau jeton.
   Garder les rôles minimaux de l’étape 2 : ce scope ne remplace pas les permissions.
4. _Credentials_ : copier le secret dans le gestionnaire de secrets de l'application (jamais dans un commit
   ou une discussion) ; le régénérer en cas de doute.

Jeton puis appel :

```bash
curl -s -d grant_type=client_credentials -d client_id=example-admin-client -d "client_secret=$SECRET" \
  https://auth.example.test/realms/example/protocol/openid-connect/token
curl -s -H "Authorization: Bearer $TOKEN" \
  "https://auth.example.test/admin/realms/example/users?username=alice&exact=true"
```

Testé localement : lecture des utilisateurs autorisée, liste des clients et realm `master` refusés (403).

## Vérifications manuelles après activation

À faire sur l'instance réelle (non automatisables sans accès à la production) :

- [ ] Connexion avec identifiant et mot de passe dans le realm ciblé.
- [ ] Erreur « identifiant ou mot de passe invalide » affichée sous les champs.
- [ ] Connexion via WhiteProvider, puis retour vers l’application avec la session ouverte.
- [ ] Premier passage fédéré d'un compte existant : écran de revue / liaison, jamais d'association silencieuse.
- [ ] Mot de passe oublié : e-mail reçu aux couleurs de la marque, lien, page de nouveau mot de passe.
- [ ] Espace compte (`/realms/<realm>/account`) : logo, couleurs, modification du profil, page « Connexion ».
- [ ] OTP et WebAuthn pour un compte qui les utilise déjà.
- [ ] Code par e-mail pour un compte sans OTP ; renvoi du code ; compte OTP sans proposition d'e-mail.
- [ ] Passkey : enregistrement depuis l'espace compte, connexion sans mot de passe ni second facteur.
- [ ] Session persistante : accès direct à l'espace compte à la réouverture et cookie renouvelé par le SSO.
- [ ] Client d'API : jeton `client_credentials`, appel autorisé, appel hors rôles refusé (403).
- [ ] Mot de passe oublié : lien reçu, mot de passe trop court refusé, alerte « mot de passe modifié » reçue.
- [ ] Un mot de passe faux n'envoie pas d'e-mail.
- [ ] Langue française par défaut, passage en anglais.
- [ ] Mode sombre, mobile.
- [ ] Console d'administration (`master`) toujours accessible.

## Montée de version de Keycloak

Version cible du projet : **26.8.2**.
Le serveur, les dépendances SPI Java, le démarrage local et la CI ciblent cette version.
Les tests historiques sur 26.8.0 ne valident pas encore 26.8.2.

### Correctif de sécurité 26.8.2

[Annonce officielle](https://www.keycloak.org/2026/11/keycloak-2682-released) et
[guide de migration versionné](https://www.keycloak.org/docs/26.8.2/upgrading/).
La version corrige notamment des prises de contrôle de compte/session, des contournements de
permissions, une XSS et des dénis de service. Leur exploitabilité dépend des fonctions activées ;
aucune tentative d’exploitation n’a été effectuée sur la production.

Points à vérifier sur une copie de la base avant déploiement :

- **API d’administration** : les clients et comptes de service personnalisés doivent avoir le scope
  `kc-admin-api`, en plus des rôles requis. Les clients intégrés `admin-cli` et
  `security-admin-console` le reçoivent automatiquement. Renouveler les jetons et vérifier les appels ;
  ne pas désactiver le contrôle d’audience pour contourner un 401.
- **Protocol mappers** : les administrateurs délégués et l’enregistrement dynamique des clients ont
  des restrictions supplémentaires. Vérifier les automatisations de création/modification de clients.
- **SAML**, si utilisé : vérifier les confirmations de sujet `bearer`, les conditions
  `ProxyRestriction` et les limites des messages SOAP avec les fournisseurs concernés.
- **Parcours** : connexion OIDC et retour dans les applications, déconnexion, récupération de mot de
  passe, Turnstile, OTP/code e-mail, passkeys, espace compte et fédération d’identité.

Conserver le Compose actif, la base, le domaine et les volumes lors de la mise à niveau.
Après validation en CI, publier une image avec un nouveau tag, puis prendre une sauvegarde avec
restauration vérifiée avant le changement d’image. Contrôler les logs, la sonde interne et les parcours
ci-dessus. Voir le [retour arrière](rollback.md).

### Risques

- **Migration du schéma de la base** (MariaDB ou PostgreSQL) : au premier démarrage d'une nouvelle version mineure, Keycloak migre
  automatiquement le schéma (Liquibase). Cette migration est **irréversible** : l'ancienne version ne peut
  plus démarrer sur la base migrée. Revenir en arrière impose de restaurer la sauvegarde de la base.
- Changements de comportement entre versions (options renommées, valeurs par défaut) : lire le
  [guide de montée de version](https://www.keycloak.org/docs/latest/upgrading/index.html) pour chaque version
  intermédiaire (26.2 → 26.8).
- Compatibilité de la base : vérifier que la version du serveur de base de données figure parmi les versions supportées par la version cible.

### Étapes

1. **Préparer** : lire les notes de version et le guide de montée de version de 26.2 à la version cible.
2. **Tester le thème** sur la version cible :
   `KC_VERSION=26.8.2 npm run e2e:keycloak` puis `npm run test:e2e`.
   Fait le 12/10/2026 avec la 1.2.0 (connexion, compte, e-mails, Turnstile) : les 63 tests de bout en bout
   passent sur 26.8.0 (base H2 de test, sans migration d'une base réelle).
3. **Mettre à jour** `KEYCLOAK_VERSION` (Dockerfile), `startKeycloakOptions.dockerImage` (`vite.config.ts`),
   `KC_VERSION` (`e2e/start-keycloak.sh`) et `keycloak.version` (`keycloak-extensions/*/pom.xml`) ;
   aligner `@keycloakify/keycloak-account-ui`, `@keycloakify/keycloak-ui-shared` et
   `@keycloakify/email-native` sur la version cible (`npm view <paquet> versions`, ex. `~260700.x` pour 26.7),
   puis `npx keycloakify sync-extensions` et comparer les fichiers personnalisés (`src/keycloak-theme/.gitignore`,
   section « Owned files ») ; publier une nouvelle release (ex. `2026.11.1`).
   Fait pour 26.8.0 : espace compte 26.7 (`~260700`, dernière publiée), e-mails `260007` (seule publiée,
   les modèles plus récents viennent du thème `base`).
4. **Répéter sur une copie** : restaurer une sauvegarde de la base Keycloak dans une base de test et y
   démarrer la nouvelle image pour valider la migration et les parcours.
5. **Fenêtre de maintenance** : arrêter Keycloak (pas de mise à jour progressive entre versions mineures),
   **sauvegarder la base** et le Compose, déployer la nouvelle image, suivre les logs de migration.
6. **Vérifier** (liste ci-dessus). En cas d'échec : [rollback.md](rollback.md), scénario « après migration ».

Option prudente : `--spi-connections-jpa--quarkus--migration-strategy=manual` fait générer le script SQL de
migration (`keycloak-database-update.sql`) sans l'appliquer, pour revue par un administrateur de base de données.

## Mise à jour de Keycloakify

Version épinglée : `11.16.1` (dernière publiée au 11/10/2026). Pour monter de version : lire le changelog,
`npm i keycloakify@<version>`, `npx keycloakify update-kc-gen`, comparer les pages personnalisées avec
`node_modules/keycloakify/src/login/pages/` (nouveaux champs, scripts), puis relancer tous les tests.

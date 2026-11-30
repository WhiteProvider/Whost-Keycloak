# syntax=docker/dockerfile:1.7
#
# WhiteProvider Identity — image Keycloak personnalisée.
#
# Remplace `quay.io/keycloak/keycloak:<version>` dans le docker-compose Coolify :
# même ENTRYPOINT, mêmes variables d'environnement (base, hostname, proxy),
# avec en plus Whost-Theme
# (connexion, espace compte et e-mails).
#
# Base : PostgreSQL par défaut, MariaDB toujours possible (KC_DB=mariadb au
# démarrage avec `start`, ou --build-arg KEYCLOAK_DB=mariadb).
#
#   docker build -t whiteprovider-identity:1.3.0 .
#
# Étapes :
#   1. deps            dépendances Node (npm ci, verrouillées par package-lock.json)
#   2. frontend        typecheck + build Vite
#   3. theme           génération du JAR de thèmes (Keycloakify + Maven)
#                      et des extensions Keycloak
#   4. keycloak-build  image Keycloak + JAR dans /opt/keycloak/providers + kc.sh build
#   5. runtime         image finale optimisée, démarrage en mode production

ARG NODE_VERSION=22
ARG KEYCLOAK_VERSION=26.8.2

# ---------------------------------------------------------------------------
# 1. Dépendances Node
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-bookworm-slim AS deps
WORKDIR /app
ENV CI=true
COPY package.json package-lock.json ./
# `postinstall` (keycloakify sync-extensions) a besoin des sources : lancé à l'étape suivante.
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund --ignore-scripts

# ---------------------------------------------------------------------------
# 2. Build du frontend (React / Vite)
# ---------------------------------------------------------------------------
FROM deps AS frontend
COPY . .
# Recopie les fichiers de l'espace compte et des e-mails fournis par les paquets
# @keycloakify/* (ignorés par git, sauf ceux personnalisés).
RUN npx keycloakify sync-extensions && npm run build

# ---------------------------------------------------------------------------
# 3. Génération des thèmes Keycloak (JAR)
# ---------------------------------------------------------------------------
FROM frontend AS theme
ARG THEME_VERSION=1.3.0
ENV THEME_VERSION=${THEME_VERSION}
RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jdk-headless maven \
    && rm -rf /var/lib/apt/lists/*
# Le nom des JAR dépend de `keycloakVersionTargets` (vite.config.ts) : on vérifie
# qu'au moins un JAR a été produit plutôt que de supposer un nom fixe.
RUN --mount=type=cache,target=/root/.m2 npx keycloakify build \
    && ls -1 dist_keycloak/*.jar
# Extension Cloudflare Turnstile (authentificateur + action d'inscription).
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -f keycloak-extensions/turnstile/pom.xml package \
    && ls -1 keycloak-extensions/turnstile/target/whiteprovider-turnstile.jar
# Extension double authentification par code e-mail.
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -f keycloak-extensions/email-code/pom.xml package \
    && ls -1 keycloak-extensions/email-code/target/whiteprovider-email-code.jar
# Extension de session persistante dans le navigateur.
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -f keycloak-extensions/browser-session/pom.xml package \
    && ls -1 keycloak-extensions/browser-session/target/whiteprovider-browser-session.jar

# ---------------------------------------------------------------------------
# 4. Image Keycloak : providers + build optimisé
# ---------------------------------------------------------------------------
FROM quay.io/keycloak/keycloak:${KEYCLOAK_VERSION} AS keycloak-build

# Options de build Keycloak : doivent correspondre à l'environnement de production.
# Elles peuvent être surchargées avec --build-arg (ou `build.args` dans le compose).
# Préfixe KEYCLOAK_ (et non KC_) : les arguments de build sont exposés comme variables
# d'environnement pendant RUN, et Keycloak interprète toute variable KC_*.
# `postgres` ou `mariadb` : les deux pilotes JDBC sont dans l'image officielle.
ARG KEYCLOAK_DB=postgres
ARG KEYCLOAK_HEALTH_ENABLED=true
ARG KEYCLOAK_METRICS_ENABLED=false
# Fonctionnalités séparées par des virgules (vide = valeurs par défaut de Keycloak).
ARG KEYCLOAK_FEATURES=""

COPY --from=theme --chown=keycloak:keycloak --chmod=644 \
    /app/dist_keycloak/*.jar \
    /app/keycloak-extensions/turnstile/target/whiteprovider-turnstile.jar \
    /app/keycloak-extensions/email-code/target/whiteprovider-email-code.jar \
    /app/keycloak-extensions/browser-session/target/whiteprovider-browser-session.jar \
    /opt/keycloak/providers/

RUN /opt/keycloak/bin/kc.sh build \
        --db="${KEYCLOAK_DB}" \
        --health-enabled="${KEYCLOAK_HEALTH_ENABLED}" \
        --metrics-enabled="${KEYCLOAK_METRICS_ENABLED}" \
        ${KEYCLOAK_FEATURES:+--features="${KEYCLOAK_FEATURES}"}

# ---------------------------------------------------------------------------
# 5. Image finale
# ---------------------------------------------------------------------------
FROM quay.io/keycloak/keycloak:${KEYCLOAK_VERSION}

ARG KEYCLOAK_VERSION
ARG THEME_VERSION=1.3.0
LABEL org.opencontainers.image.title="whiteprovider-identity" \
      org.opencontainers.image.description="Keycloak ${KEYCLOAK_VERSION} avec les thèmes WhiteProvider Identity (connexion, compte, e-mails)" \
      org.opencontainers.image.version="${THEME_VERSION}" \
      org.opencontainers.image.vendor="WhiteProvider / Altys Systems"

COPY --from=keycloak-build /opt/keycloak/ /opt/keycloak/

USER 1000
EXPOSE 8080 9000

ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]
CMD ["start", "--optimized"]

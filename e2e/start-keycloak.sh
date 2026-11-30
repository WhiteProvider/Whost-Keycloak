#!/usr/bin/env bash
#
# Démarre un Keycloak local jetable pour les tests de bout en bout :
# base H2 recréée à chaque lancement, realms de test importés depuis e2e/realms,
# thème compilé (dist_keycloak) installé dans providers/.
#
# Aucune connexion à la production : tout reste dans .tools/ (ignoré par git).

set -euo pipefail

KC_VERSION="${KC_VERSION:-26.8.2}"
KC_PORT="${KC_PORT:-8089}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TOOLS="$ROOT/.tools"
KC_HOME="$TOOLS/keycloak-$KC_VERSION"
shopt -s nullglob
JARS=("$ROOT"/dist_keycloak/*.jar)
shopt -u nullglob

if [ ${#JARS[@]} -eq 0 ]; then
    echo "Aucun JAR dans dist_keycloak/ : lancez d'abord « npm run build-keycloak-theme »." >&2
    exit 1
fi

if [ -z "${JAVA_HOME:-}" ] && ! command -v java >/dev/null 2>&1; then
    for candidate in "$TOOLS"/jdk-*/Contents/Home "$TOOLS"/jdk-*; do
        if [ -x "$candidate/bin/java" ]; then
            export JAVA_HOME="$candidate"
            break
        fi
    done
fi
if [ -z "${JAVA_HOME:-}" ] && ! command -v java >/dev/null 2>&1; then
    echo "Java 17+ requis (JAVA_HOME ou java dans le PATH)." >&2
    exit 1
fi

if [ ! -d "$KC_HOME" ]; then
    mkdir -p "$TOOLS"
    echo "Téléchargement de Keycloak $KC_VERSION…"
    curl -fsSL "https://github.com/keycloak/keycloak/releases/download/$KC_VERSION/keycloak-$KC_VERSION.tar.gz" | tar xz -C "$TOOLS"
fi

rm -rf "$KC_HOME/data"
mkdir -p "$KC_HOME/data/import"
cp "$ROOT"/e2e/realms/*.json "$KC_HOME/data/import/"
rm -f "$KC_HOME"/providers/*.jar
cp "${JARS[@]}" "$KC_HOME/providers/"

TURNSTILE_JAR="$ROOT/keycloak-extensions/turnstile/target/whiteprovider-turnstile.jar"
if [ ! -f "$TURNSTILE_JAR" ]; then
    echo "Extension Turnstile absente : lancez d'abord « mvn -f keycloak-extensions/turnstile package »." >&2
    exit 1
fi
cp "$TURNSTILE_JAR" "$KC_HOME/providers/"

EMAIL_CODE_JAR="$ROOT/keycloak-extensions/email-code/target/whiteprovider-email-code.jar"
if [ ! -f "$EMAIL_CODE_JAR" ]; then
    echo "Extension code e-mail absente : lancez d'abord « mvn -f keycloak-extensions/email-code package »." >&2
    exit 1
fi
cp "$EMAIL_CODE_JAR" "$KC_HOME/providers/"

BROWSER_SESSION_JAR="$ROOT/keycloak-extensions/browser-session/target/whiteprovider-browser-session.jar"
if [ ! -f "$BROWSER_SESSION_JAR" ]; then
    echo "Extension session navigateur absente : lancez d'abord « mvn -f keycloak-extensions/browser-session package »." >&2
    exit 1
fi
cp "$BROWSER_SESSION_JAR" "$KC_HOME/providers/"

# Clés de test publiques de Cloudflare (le widget passe toujours ; Siteverify répond « example.com »).
export TURNSTILE_SITE_KEY="${TURNSTILE_SITE_KEY:-1x00000000000000000000AA}"
export TURNSTILE_SECRET="${TURNSTILE_SECRET:-1x0000000000000000000000000000000AA}"
export TURNSTILE_HOSTNAMES="${TURNSTILE_HOSTNAMES:-example.com}"

# Alertes de sécurité par e-mail : pas d'e-mail à chaque échec de connexion (comme en production).
export KC_SPI_EVENTS_LISTENER__EMAIL__EXCLUDE_EVENTS="${KC_SPI_EVENTS_LISTENER__EMAIL__EXCLUDE_EVENTS:-LOGIN_ERROR}"

export KC_BOOTSTRAP_ADMIN_USERNAME="${KC_BOOTSTRAP_ADMIN_USERNAME:-admin}"
export KC_BOOTSTRAP_ADMIN_PASSWORD="${KC_BOOTSTRAP_ADMIN_PASSWORD:-admin}"

# Domaines de test interceptés par Playwright.
export WP_UMAMI_SCRIPT_URL="https://umami.example.test/script.js"
export WP_UMAMI_WEBSITE_ID="00000000-0000-4000-8000-000000000001"

exec "$KC_HOME/bin/kc.sh" start-dev --http-host=127.0.0.1 --http-port="$KC_PORT" --import-realm

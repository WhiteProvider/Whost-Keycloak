package net.whiteprovider.identity.turnstile;

import java.util.Arrays;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Configuration lue dans l'environnement du conteneur Keycloak (Coolify), jamais dans l'image ni en base :
 *
 * <ul>
 *   <li>{@code TURNSTILE_SITE_KEY} : clé publique du widget ;</li>
 *   <li>{@code TURNSTILE_SECRET} : clé secrète, utilisée uniquement pour l'appel serveur à Siteverify ;</li>
 *   <li>{@code TURNSTILE_HOSTNAMES} : noms d'hôte acceptés dans la réponse Siteverify, séparés par des virgules
 *       (production : {@code auth.example.test}, jamais {@code localhost}).</li>
 * </ul>
 */
public record TurnstileConfig(String siteKey, String secret, Set<String> hostnames) {

    /** Clés secrètes de test publiées par Cloudflare : leurs réponses ne contiennent pas d'action. */
    private static final Set<String> TESTING_SECRETS = Set.of(
            "1x0000000000000000000000000000000AA",
            "2x0000000000000000000000000000000AA",
            "3x0000000000000000000000000000000AA");

    public static TurnstileConfig fromEnvironment() {
        return from(System.getenv());
    }

    static TurnstileConfig from(Map<String, String> env) {
        String hostnames = env.getOrDefault("TURNSTILE_HOSTNAMES", "");
        return new TurnstileConfig(
                env.getOrDefault("TURNSTILE_SITE_KEY", "").trim(),
                env.getOrDefault("TURNSTILE_SECRET", "").trim(),
                Arrays.stream(hostnames.split(","))
                        .map(String::trim)
                        .filter(hostname -> !hostname.isEmpty())
                        .collect(Collectors.toUnmodifiableSet()));
    }

    public boolean isComplete() {
        return !siteKey.isEmpty() && !secret.isEmpty() && !hostnames.isEmpty();
    }

    public boolean usesTestingSecret() {
        return TESTING_SECRETS.contains(secret);
    }

    @Override
    public String toString() {
        return "TurnstileConfig[siteKey=" + siteKey + ", secret=" + (secret.isEmpty() ? "absent" : "***")
                + ", hostnames=" + hostnames + "]";
    }
}

package net.whiteprovider.identity.emailcode;

import java.util.Map;

/**
 * Réglages d'une étape « code par e-mail » (configuration de l'exécution dans le flux). Toute valeur absente,
 * illisible ou hors bornes est remplacée par la valeur par défaut.
 */
public record EmailCodeSettings(int length, int ttlSeconds, int maxAttempts, int resendCooldownSeconds, int maxSends) {

    static final String LENGTH = "length";
    static final String TTL = "ttl";
    static final String MAX_ATTEMPTS = "maxAttempts";
    static final String RESEND_COOLDOWN = "resendCooldown";
    static final String MAX_SENDS = "maxSends";

    public static final EmailCodeSettings DEFAULTS = new EmailCodeSettings(6, 300, 5, 30, 5);

    public static EmailCodeSettings from(Map<String, String> config) {
        if (config == null) {
            return DEFAULTS;
        }
        return new EmailCodeSettings(
                bounded(config.get(LENGTH), DEFAULTS.length, 6, 8),
                bounded(config.get(TTL), DEFAULTS.ttlSeconds, 60, 900),
                bounded(config.get(MAX_ATTEMPTS), DEFAULTS.maxAttempts, 1, 10),
                bounded(config.get(RESEND_COOLDOWN), DEFAULTS.resendCooldownSeconds, 0, 300),
                bounded(config.get(MAX_SENDS), DEFAULTS.maxSends, 1, 10));
    }

    /** Durée de validité arrondie à la minute supérieure, pour l'affichage. */
    public int ttlMinutes() {
        return (ttlSeconds + 59) / 60;
    }

    private static int bounded(String raw, int fallback, int min, int max) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        try {
            int value = Integer.parseInt(raw.trim());
            return value < min || value > max ? fallback : value;
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}

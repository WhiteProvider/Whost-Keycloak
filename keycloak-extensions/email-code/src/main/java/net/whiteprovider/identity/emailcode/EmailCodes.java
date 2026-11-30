package net.whiteprovider.identity.emailcode;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;

/** Génération, comparaison et affichage des codes envoyés par e-mail. */
public final class EmailCodes {

    private static final SecureRandom RANDOM = new SecureRandom();

    private EmailCodes() {
    }

    public static String generate(int length) {
        StringBuilder code = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            code.append(RANDOM.nextInt(10));
        }
        return code.toString();
    }

    /**
     * Comparaison en temps constant. Espaces et tirets saisis par l'utilisateur sont ignorés
     * (« 123 456 », « 123-456 »).
     */
    public static boolean matches(String expected, String submitted) {
        if (expected == null || submitted == null) {
            return false;
        }
        String normalized = submitted.replaceAll("[\\s-]", "");
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8), normalized.getBytes(StandardCharsets.UTF_8));
    }

    /** Adresse partiellement masquée, pour confirmer le destinataire sans l'exposer entièrement. */
    public static String mask(String email) {
        if (email == null) {
            return "";
        }
        int at = email.lastIndexOf('@');
        if (at <= 0) {
            return "•••";
        }
        String local = email.substring(0, at);
        String visible = local.length() <= 2
                ? local.substring(0, 1) + "•••"
                : local.charAt(0) + "•••" + local.charAt(local.length() - 1);
        return visible + email.substring(at);
    }
}

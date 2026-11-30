package net.whiteprovider.identity.turnstile;

import com.fasterxml.jackson.databind.JsonNode;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.apache.http.NameValuePair;
import org.apache.http.client.config.RequestConfig;
import org.apache.http.client.entity.UrlEncodedFormEntity;
import org.apache.http.client.methods.CloseableHttpResponse;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.message.BasicNameValuePair;
import org.apache.http.util.EntityUtils;
import org.jboss.logging.Logger;
import org.keycloak.connections.httpclient.HttpClientProvider;
import org.keycloak.headers.SecurityHeadersProvider;
import org.keycloak.forms.login.LoginFormsProvider;
import org.keycloak.models.KeycloakSession;
import org.keycloak.util.JsonSerialization;

/**
 * Vérification serveur d'un jeton Turnstile (Siteverify). Échec fermé : toute erreur réseau, réponse
 * inattendue, action ou nom d'hôte différent refuse la requête. Le jeton et la clé secrète ne sont jamais
 * journalisés.
 */
public final class TurnstileVerifier {

    public static final String RESPONSE_FIELD = "cf-turnstile-response";
    /** Message d'erreur défini dans le thème (i18n `wpTurnstileFailed`). */
    public static final String FAILED_MESSAGE = "wpTurnstileFailed";
    public static final String EVENT_ERROR = "turnstile_failed";

    static final String SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
    static final String CHALLENGE_ORIGIN = "https://challenges.cloudflare.com";
    private static final int MAX_TOKEN_LENGTH = 2048;
    private static final int TIMEOUT_MS = 10_000;

    private static final Logger LOG = Logger.getLogger(TurnstileVerifier.class);

    private TurnstileVerifier() {
    }

    /**
     * Ajoute le widget à la page : clé publique et action transmises au thème, iframe Cloudflare autorisée
     * dans la CSP de cette réponse uniquement.
     */
    public static LoginFormsProvider prepareForm(KeycloakSession session, LoginFormsProvider form,
            TurnstileConfig config, String action) {
        allowChallengeFrame(session);
        return withWidget(form, config, action);
    }

    /** Attributs lus par le thème (`kcContext.wpTurnstileSiteKey`, `kcContext.wpTurnstileAction`). */
    public static LoginFormsProvider withWidget(LoginFormsProvider form, TurnstileConfig config, String action) {
        return form.setAttribute("wpTurnstileSiteKey", config.siteKey())
                .setAttribute("wpTurnstileAction", action);
    }

    public static void allowChallengeFrame(KeycloakSession session) {
        SecurityHeadersProvider headers = session.getProvider(SecurityHeadersProvider.class);
        if (headers != null) {
            headers.options().allowFrameSrc(CHALLENGE_ORIGIN);
        }
    }

    public static boolean verify(KeycloakSession session, TurnstileConfig config, String token, String remoteIp,
            String expectedAction) {
        if (!config.isComplete()) {
            LOG.error("Turnstile activé dans le flux mais non configuré (TURNSTILE_SITE_KEY, TURNSTILE_SECRET, "
                    + "TURNSTILE_HOSTNAMES) : requête refusée.");
            return false;
        }
        if (token == null || token.isBlank() || token.length() > MAX_TOKEN_LENGTH) {
            LOG.debug("Jeton Turnstile absent ou invalide.");
            return false;
        }

        List<NameValuePair> params = new ArrayList<>();
        params.add(new BasicNameValuePair("secret", config.secret()));
        params.add(new BasicNameValuePair("response", token));
        if (remoteIp != null && !remoteIp.isBlank()) {
            params.add(new BasicNameValuePair("remoteip", remoteIp));
        }

        HttpPost post = new HttpPost(SITEVERIFY_URL);
        post.setConfig(RequestConfig.custom()
                .setConnectTimeout(TIMEOUT_MS)
                .setConnectionRequestTimeout(TIMEOUT_MS)
                .setSocketTimeout(TIMEOUT_MS)
                .build());
        post.setEntity(new UrlEncodedFormEntity(params, StandardCharsets.UTF_8));

        try (CloseableHttpResponse response =
                session.getProvider(HttpClientProvider.class).getHttpClient().execute(post)) {
            int status = response.getStatusLine().getStatusCode();
            String body = response.getEntity() == null ? "" : EntityUtils.toString(response.getEntity());
            if (status != 200) {
                LOG.warnf("Siteverify a répondu HTTP %d : requête refusée.", status);
                return false;
            }
            return isAccepted(JsonSerialization.readValue(body, JsonNode.class), expectedAction, config);
        } catch (Exception e) {
            LOG.warnf("Siteverify injoignable ou réponse illisible (%s) : requête refusée.", e.getClass().getSimpleName());
            return false;
        }
    }

    static boolean isAccepted(JsonNode result, String expectedAction, TurnstileConfig config) {
        if (result == null || !result.path("success").asBoolean(false)) {
            LOG.debugf("Turnstile refusé : %s", result == null ? "réponse vide" : result.path("error-codes"));
            return false;
        }
        String hostname = result.path("hostname").asText("");
        if (!config.hostnames().contains(hostname)) {
            LOG.warnf("Turnstile refusé : nom d'hôte inattendu « %s ».", hostname);
            return false;
        }
        String action = result.path("action").asText("");
        boolean testingResult = config.usesTestingSecret() && result.path("metadata").path("result_with_testing_key").asBoolean(false);
        if (!testingResult && !expectedAction.equals(action)) {
            LOG.warnf("Turnstile refusé : action « %s » au lieu de « %s ».", action, expectedAction);
            return false;
        }
        return true;
    }
}

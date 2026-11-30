package net.whiteprovider.identity.turnstile;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.Test;

class TurnstileVerifierTest {

    private static final ObjectMapper JSON = new ObjectMapper();

    private static final TurnstileConfig PRODUCTION = TurnstileConfig.from(Map.of(
            "TURNSTILE_SITE_KEY", "0x4AAAAAAA-site",
            "TURNSTILE_SECRET", "0x4AAAAAAA-secret",
            "TURNSTILE_HOSTNAMES", "auth.example.test"));

    private static final TurnstileConfig TESTING = TurnstileConfig.from(Map.of(
            "TURNSTILE_SITE_KEY", "1x00000000000000000000AA",
            "TURNSTILE_SECRET", "1x0000000000000000000000000000000AA",
            "TURNSTILE_HOSTNAMES", "example.com"));

    private static JsonNode json(String value) throws Exception {
        return JSON.readTree(value);
    }

    @Test
    void acceptsMatchingSuccessActionAndHostname() throws Exception {
        assertTrue(TurnstileVerifier.isAccepted(
                json("{\"success\":true,\"hostname\":\"auth.example.test\",\"action\":\"login\"}"),
                "login", PRODUCTION));
    }

    @Test
    void rejectsFailureUnknownHostnameOrOtherAction() throws Exception {
        assertFalse(TurnstileVerifier.isAccepted(
                json("{\"success\":false,\"error-codes\":[\"invalid-input-response\"]}"), "login", PRODUCTION));
        assertFalse(TurnstileVerifier.isAccepted(
                json("{\"success\":true,\"hostname\":\"evil.example\",\"action\":\"login\"}"), "login", PRODUCTION));
        assertFalse(TurnstileVerifier.isAccepted(
                json("{\"success\":true,\"hostname\":\"auth.example.test\",\"action\":\"register\"}"),
                "login", PRODUCTION));
        assertFalse(TurnstileVerifier.isAccepted(
                json("{\"success\":true,\"hostname\":\"auth.example.test\"}"), "login", PRODUCTION));
        assertFalse(TurnstileVerifier.isAccepted(null, "login", PRODUCTION));
    }

    @Test
    void skipsActionOnlyForCloudflareTestingKeys() throws Exception {
        String testingResult = "{\"success\":true,\"hostname\":\"example.com\",\"metadata\":{\"result_with_testing_key\":true}}";
        assertTrue(TurnstileVerifier.isAccepted(json(testingResult), "login", TESTING));

        String forged = "{\"success\":true,\"hostname\":\"auth.example.test\",\"metadata\":{\"result_with_testing_key\":true}}";
        assertFalse(TurnstileVerifier.isAccepted(json(forged), "login", PRODUCTION));
    }

    @Test
    void configRequiresAllValuesAndNeverPrintsTheSecret() {
        assertTrue(PRODUCTION.isComplete());
        assertFalse(TurnstileConfig.from(Map.of("TURNSTILE_SITE_KEY", "x", "TURNSTILE_SECRET", "y")).isComplete());
        assertFalse(PRODUCTION.toString().contains("0x4AAAAAAA-secret"));
        assertTrue(TurnstileConfig.from(Map.of("TURNSTILE_HOSTNAMES", " a.example , ,b.example "))
                .hostnames().containsAll(java.util.Set.of("a.example", "b.example")));
    }
}

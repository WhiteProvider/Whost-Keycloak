package net.whiteprovider.identity.emailcode;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class EmailCodesTest {

    @Test
    void generatesDigitsOfTheRequestedLength() {
        Set<String> codes = new HashSet<>();
        for (int i = 0; i < 200; i++) {
            String code = EmailCodes.generate(6);
            assertTrue(code.matches("\\d{6}"), code);
            codes.add(code);
        }
        assertTrue(codes.size() > 190, "codes trop souvent identiques");
        assertTrue(EmailCodes.generate(8).matches("\\d{8}"));
    }

    @Test
    void matchesIgnoringSpacesAndDashes() {
        assertTrue(EmailCodes.matches("123456", "123456"));
        assertTrue(EmailCodes.matches("123456", " 123 456 "));
        assertTrue(EmailCodes.matches("123456", "123-456"));
        assertFalse(EmailCodes.matches("123456", "123457"));
        assertFalse(EmailCodes.matches("123456", "12345"));
        assertFalse(EmailCodes.matches("123456", ""));
        assertFalse(EmailCodes.matches("123456", null));
        assertFalse(EmailCodes.matches(null, "123456"));
    }

    @Test
    void masksTheLocalPart() {
        assertEquals("a•••e@whiteprovider.pf", EmailCodes.mask("alice@whiteprovider.pf"));
        assertEquals("j•••@altyssystems.net", EmailCodes.mask("jo@altyssystems.net"));
        assertEquals("•••", EmailCodes.mask("invalide"));
        assertEquals("", EmailCodes.mask(null));
    }

    @Test
    void settingsFallBackToDefaultsWhenMissingOrOutOfBounds() {
        assertEquals(EmailCodeSettings.DEFAULTS, EmailCodeSettings.from(null));
        assertEquals(EmailCodeSettings.DEFAULTS, EmailCodeSettings.from(Map.of(
                "length", "4", "ttl", "abc", "maxAttempts", "0", "resendCooldown", "-1", "maxSends", "99")));

        EmailCodeSettings custom = EmailCodeSettings.from(Map.of(
                "length", "8", "ttl", "600", "maxAttempts", "3", "resendCooldown", "0", "maxSends", "2"));
        assertEquals(new EmailCodeSettings(8, 600, 3, 0, 2), custom);
        assertEquals(10, custom.ttlMinutes());
        assertEquals(5, EmailCodeSettings.DEFAULTS.ttlMinutes());
    }
}

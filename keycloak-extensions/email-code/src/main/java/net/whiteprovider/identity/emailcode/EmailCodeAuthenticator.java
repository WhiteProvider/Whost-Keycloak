package net.whiteprovider.identity.emailcode;

import jakarta.ws.rs.core.MultivaluedMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.jboss.logging.Logger;
import org.keycloak.authentication.AuthenticationFlowContext;
import org.keycloak.authentication.AuthenticationFlowError;
import org.keycloak.authentication.Authenticator;
import org.keycloak.common.util.Time;
import org.keycloak.email.EmailException;
import org.keycloak.email.EmailTemplateProvider;
import org.keycloak.events.Details;
import org.keycloak.events.Errors;
import org.keycloak.forms.login.LoginFormsProvider;
import org.keycloak.models.AuthenticatorConfigModel;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.RealmModel;
import org.keycloak.models.SubjectCredentialManager;
import org.keycloak.models.UserModel;
import org.keycloak.models.credential.OTPCredentialModel;
import org.keycloak.models.credential.WebAuthnCredentialModel;
import org.keycloak.models.utils.FormMessage;
import org.keycloak.sessions.AuthenticationSessionModel;

/**
 * Second facteur par code à usage unique envoyé à l'adresse e-mail du compte.
 *
 * <p>Destiné aux utilisateurs qui n'ont configuré ni application d'authentification (OTP) ni clé de sécurité
 * (WebAuthn) : pour eux, {@link #configuredFor} répond faux et Keycloak leur demande leur propre méthode. Keycloak
 * propose toujours les étapes sans identifiant stocké dans « Essayer une autre méthode » : l'étape doit donc être
 * seule dans son sous-flux conditionnel (« Condition - user configured »), après celui de l'OTP et de WebAuthn. Le
 * code reste dans la session d'authentification (côté serveur), expire, n'accepte qu'un nombre limité
 * d'essais, et chaque code faux compte comme un échec pour la détection de force brute du realm.
 */
public class EmailCodeAuthenticator implements Authenticator {

    public static final String PAGE = "wp-login-email-code.ftl";
    static final String CODE_FIELD = "emailCode";
    static final String RESEND_FIELD = "resend";
    static final String EMAIL_TEMPLATE = "wp-email-code.ftl";
    static final String EMAIL_SUBJECT = "wpEmailCodeSubject";

    private static final String NOTE_CODE = "wp-email-code";
    private static final String NOTE_EXPIRES_AT = "wp-email-code-expires-at";
    private static final String NOTE_ATTEMPTS = "wp-email-code-attempts";
    private static final String NOTE_SENT_AT = "wp-email-code-sent-at";
    private static final String NOTE_SENDS = "wp-email-code-sends";

    private static final Logger LOG = Logger.getLogger(EmailCodeAuthenticator.class);

    @Override
    public void authenticate(AuthenticationFlowContext context) {
        EmailCodeSettings settings = settings(context);
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        // Rechargement de la page ou retour depuis « Essayer une autre méthode » : pas de nouvel envoi.
        if (hasActiveCode(authSession)) {
            context.challenge(form(context, settings).createForm(PAGE));
            return;
        }
        LoginFormsProvider form = sendCode(context, settings) ? form(context, settings)
                : form(context, settings).setError("wpEmailCodeSendFailed");
        context.challenge(form.createForm(PAGE));
    }

    @Override
    public void action(AuthenticationFlowContext context) {
        EmailCodeSettings settings = settings(context);
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        MultivaluedMap<String, String> formData = context.getHttpRequest().getDecodedFormParameters();

        if (formData.containsKey(RESEND_FIELD)) {
            resend(context, settings);
            return;
        }

        if (!hasActiveCode(authSession)) {
            context.getEvent().user(context.getUser()).error(Errors.EXPIRED_CODE);
            clearCode(authSession);
            context.challenge(form(context, settings).setError("wpEmailCodeExpired").createForm(PAGE));
            return;
        }

        if (EmailCodes.matches(authSession.getAuthNote(NOTE_CODE), formData.getFirst(CODE_FIELD))) {
            clearAll(authSession);
            context.success();
            return;
        }

        context.getEvent().user(context.getUser()).error(Errors.INVALID_USER_CREDENTIALS);
        int attempts = intNote(authSession, NOTE_ATTEMPTS) + 1;
        LoginFormsProvider form = form(context, settings);
        if (attempts >= settings.maxAttempts()) {
            clearCode(authSession);
            form.setError("wpEmailCodeTooManyAttempts");
        } else {
            authSession.setAuthNote(NOTE_ATTEMPTS, String.valueOf(attempts));
            form.addError(new FormMessage(CODE_FIELD, "wpEmailCodeInvalid"));
        }
        context.failureChallenge(AuthenticationFlowError.INVALID_CREDENTIALS, form.createForm(PAGE));
    }

    private void resend(AuthenticationFlowContext context, EmailCodeSettings settings) {
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        long waitMillis = longNote(authSession, NOTE_SENT_AT) + settings.resendCooldownSeconds() * 1000L
                - Time.currentTimeMillis();
        LoginFormsProvider form;
        if (waitMillis > 0) {
            form = form(context, settings).setError("wpEmailCodeResendWait", (waitMillis + 999) / 1000);
        } else if (intNote(authSession, NOTE_SENDS) >= settings.maxSends()) {
            form = form(context, settings).setError("wpEmailCodeSendLimit");
        } else if (!sendCode(context, settings)) {
            form = form(context, settings).setError("wpEmailCodeSendFailed");
        } else {
            form = form(context, settings).setSuccess("wpEmailCodeResent");
        }
        context.challenge(form.createForm(PAGE));
    }

    private boolean sendCode(AuthenticationFlowContext context, EmailCodeSettings settings) {
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        int sends = intNote(authSession, NOTE_SENDS);
        if (sends >= settings.maxSends()) {
            return false;
        }

        UserModel user = context.getUser();
        String code = EmailCodes.generate(settings.length());
        Map<String, Object> attributes = new HashMap<>();
        attributes.put("code", code);
        attributes.put("ttlMinutes", settings.ttlMinutes());
        try {
            context.getSession().getProvider(EmailTemplateProvider.class)
                    .setRealm(context.getRealm())
                    .setUser(user)
                    .setAuthenticationSession(authSession)
                    .send(EMAIL_SUBJECT, List.of(), EMAIL_TEMPLATE, attributes);
        } catch (EmailException e) {
            LOG.errorf("Code de connexion non envoyé (realm %s, utilisateur %s) : %s",
                    context.getRealm().getName(), user.getId(), e.getMessage());
            context.getEvent().user(user).detail(Details.EMAIL, user.getEmail()).error(Errors.EMAIL_SEND_FAILED);
            return false;
        }

        long now = Time.currentTimeMillis();
        authSession.setAuthNote(NOTE_CODE, code);
        authSession.setAuthNote(NOTE_EXPIRES_AT, String.valueOf(now + settings.ttlSeconds() * 1000L));
        authSession.setAuthNote(NOTE_ATTEMPTS, "0");
        authSession.setAuthNote(NOTE_SENT_AT, String.valueOf(now));
        authSession.setAuthNote(NOTE_SENDS, String.valueOf(sends + 1));
        return true;
    }

    /** Attributs lus par le thème (`kcContext.wpEmailCodeAddress`, `wpEmailCodeTtl`, `wpEmailCodeLength`). */
    private static LoginFormsProvider form(AuthenticationFlowContext context, EmailCodeSettings settings) {
        return context.form()
                .setAttribute("wpEmailCodeAddress", EmailCodes.mask(context.getUser().getEmail()))
                .setAttribute("wpEmailCodeTtl", settings.ttlMinutes())
                .setAttribute("wpEmailCodeLength", settings.length());
    }

    private static EmailCodeSettings settings(AuthenticationFlowContext context) {
        AuthenticatorConfigModel config = context.getAuthenticatorConfig();
        return EmailCodeSettings.from(config == null ? null : config.getConfig());
    }

    private static boolean hasActiveCode(AuthenticationSessionModel authSession) {
        return authSession.getAuthNote(NOTE_CODE) != null
                && Time.currentTimeMillis() < longNote(authSession, NOTE_EXPIRES_AT);
    }

    private static void clearCode(AuthenticationSessionModel authSession) {
        authSession.removeAuthNote(NOTE_CODE);
        authSession.removeAuthNote(NOTE_EXPIRES_AT);
        authSession.removeAuthNote(NOTE_ATTEMPTS);
    }

    private static void clearAll(AuthenticationSessionModel authSession) {
        clearCode(authSession);
        authSession.removeAuthNote(NOTE_SENT_AT);
        authSession.removeAuthNote(NOTE_SENDS);
    }

    private static int intNote(AuthenticationSessionModel authSession, String name) {
        return (int) longNote(authSession, name);
    }

    private static long longNote(AuthenticationSessionModel authSession, String name) {
        String value = authSession.getAuthNote(name);
        if (value == null) {
            return 0;
        }
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    @Override
    public boolean requiresUser() {
        return true;
    }

    /** Uniquement les comptes avec une adresse e-mail et sans autre second facteur. */
    @Override
    public boolean configuredFor(KeycloakSession session, RealmModel realm, UserModel user) {
        String email = user.getEmail();
        if (email == null || email.isBlank()) {
            return false;
        }
        SubjectCredentialManager credentials = user.credentialManager();
        return !credentials.isConfiguredFor(OTPCredentialModel.TYPE)
                && !credentials.isConfiguredFor(WebAuthnCredentialModel.TYPE_TWOFACTOR);
    }

    @Override
    public void setRequiredActions(KeycloakSession session, RealmModel realm, UserModel user) {
    }

    @Override
    public void close() {
    }
}

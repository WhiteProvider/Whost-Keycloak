package net.whiteprovider.identity.turnstile;

import jakarta.ws.rs.core.MultivaluedMap;
import java.util.List;
import org.keycloak.Config;
import org.keycloak.authentication.FormAction;
import org.keycloak.authentication.FormActionFactory;
import org.keycloak.authentication.FormContext;
import org.keycloak.authentication.ValidationContext;
import org.keycloak.events.Errors;
import org.keycloak.forms.login.LoginFormsProvider;
import org.keycloak.models.AuthenticationExecutionModel.Requirement;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;
import org.keycloak.models.RealmModel;
import org.keycloak.models.UserModel;
import org.keycloak.models.utils.FormMessage;
import org.keycloak.provider.ProviderConfigProperty;

/**
 * Étape du formulaire d'inscription natif (même principe que « reCAPTCHA » de Keycloak) : le compte n'est
 * créé que si le jeton Turnstile est validé côté serveur.
 */
public class TurnstileRegistrationFormAction implements FormAction, FormActionFactory {

    public static final String PROVIDER_ID = "wp-turnstile-registration";
    static final String ACTION = "register";

    private static final Requirement[] REQUIREMENT_CHOICES = { Requirement.REQUIRED, Requirement.DISABLED };

    private TurnstileConfig config = TurnstileConfig.fromEnvironment();

    @Override
    public void buildPage(FormContext context, LoginFormsProvider form) {
        TurnstileVerifier.prepareForm(context.getSession(), form, config, ACTION);
    }

    @Override
    public void validate(ValidationContext context) {
        MultivaluedMap<String, String> formData = context.getHttpRequest().getDecodedFormParameters();
        String token = formData.getFirst(TurnstileVerifier.RESPONSE_FIELD);
        String remoteIp = context.getConnection().getRemoteAddr();

        if (TurnstileVerifier.verify(context.getSession(), config, token, remoteIp, ACTION)) {
            context.success();
            return;
        }
        formData.remove(TurnstileVerifier.RESPONSE_FIELD);
        context.error(Errors.INVALID_REGISTRATION);
        context.validationError(formData, List.of(new FormMessage(null, TurnstileVerifier.FAILED_MESSAGE)));
        context.excludeOtherErrors();
    }

    @Override
    public void success(FormContext context) {
    }

    @Override
    public boolean requiresUser() {
        return false;
    }

    @Override
    public boolean configuredFor(KeycloakSession session, RealmModel realm, UserModel user) {
        return true;
    }

    @Override
    public void setRequiredActions(KeycloakSession session, RealmModel realm, UserModel user) {
    }

    @Override
    public FormAction create(KeycloakSession session) {
        return this;
    }

    @Override
    public void init(Config.Scope scope) {
        config = TurnstileConfig.fromEnvironment();
    }

    @Override
    public void postInit(KeycloakSessionFactory factory) {
    }

    @Override
    public void close() {
    }

    @Override
    public String getId() {
        return PROVIDER_ID;
    }

    @Override
    public String getDisplayType() {
        return "Turnstile (WhiteProvider)";
    }

    @Override
    public String getReferenceCategory() {
        return "turnstile";
    }

    @Override
    public String getHelpText() {
        return "Vérification Cloudflare Turnstile côté serveur avant la création du compte "
                + "(variables TURNSTILE_SITE_KEY, TURNSTILE_SECRET, TURNSTILE_HOSTNAMES).";
    }

    @Override
    public boolean isConfigurable() {
        return false;
    }

    @Override
    public Requirement[] getRequirementChoices() {
        return REQUIREMENT_CHOICES;
    }

    @Override
    public boolean isUserSetupAllowed() {
        return false;
    }

    @Override
    public List<ProviderConfigProperty> getConfigProperties() {
        return List.of();
    }
}

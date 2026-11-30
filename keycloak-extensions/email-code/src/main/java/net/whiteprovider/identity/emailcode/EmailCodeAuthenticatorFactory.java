package net.whiteprovider.identity.emailcode;

import java.util.List;
import org.keycloak.Config;
import org.keycloak.authentication.Authenticator;
import org.keycloak.authentication.AuthenticatorFactory;
import org.keycloak.models.AuthenticationExecutionModel.Requirement;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;
import org.keycloak.provider.ProviderConfigProperty;
import org.keycloak.provider.ProviderConfigurationBuilder;

public class EmailCodeAuthenticatorFactory implements AuthenticatorFactory {

    public static final String PROVIDER_ID = "wp-email-code";

    private static final EmailCodeAuthenticator SINGLETON = new EmailCodeAuthenticator();

    /**
     * Pas de « Required » : l'étape ne s'applique qu'aux comptes sans autre second facteur ({@code configuredFor}) ;
     * en « Required », un compte sans adresse e-mail serait bloqué au lieu d'être ignoré.
     */
    private static final Requirement[] REQUIREMENT_CHOICES = { Requirement.ALTERNATIVE, Requirement.DISABLED };

    private static final List<ProviderConfigProperty> CONFIG = ProviderConfigurationBuilder.create()
            .property()
            .name(EmailCodeSettings.LENGTH)
            .label("Longueur du code")
            .helpText("Nombre de chiffres (6 à 8).")
            .type(ProviderConfigProperty.INTEGER_TYPE)
            .defaultValue(EmailCodeSettings.DEFAULTS.length())
            .add()
            .property()
            .name(EmailCodeSettings.TTL)
            .label("Validité (secondes)")
            .helpText("Durée de validité du code, de 60 à 900 secondes.")
            .type(ProviderConfigProperty.INTEGER_TYPE)
            .defaultValue(EmailCodeSettings.DEFAULTS.ttlSeconds())
            .add()
            .property()
            .name(EmailCodeSettings.MAX_ATTEMPTS)
            .label("Essais par code")
            .helpText("Nombre de codes faux acceptés avant d'exiger un nouveau code (1 à 10).")
            .type(ProviderConfigProperty.INTEGER_TYPE)
            .defaultValue(EmailCodeSettings.DEFAULTS.maxAttempts())
            .add()
            .property()
            .name(EmailCodeSettings.RESEND_COOLDOWN)
            .label("Délai avant renvoi (secondes)")
            .helpText("Attente minimale entre deux envois (0 à 300 secondes).")
            .type(ProviderConfigProperty.INTEGER_TYPE)
            .defaultValue(EmailCodeSettings.DEFAULTS.resendCooldownSeconds())
            .add()
            .property()
            .name(EmailCodeSettings.MAX_SENDS)
            .label("Envois par connexion")
            .helpText("Nombre maximal d'e-mails envoyés pour une même tentative de connexion (1 à 10).")
            .type(ProviderConfigProperty.INTEGER_TYPE)
            .defaultValue(EmailCodeSettings.DEFAULTS.maxSends())
            .add()
            .build();

    @Override
    public Authenticator create(KeycloakSession session) {
        return SINGLETON;
    }

    @Override
    public String getId() {
        return PROVIDER_ID;
    }

    @Override
    public String getDisplayType() {
        return "Email Code Form (WhiteProvider)";
    }

    @Override
    public String getHelpText() {
        return "Second facteur : code à usage unique envoyé à l'adresse e-mail du compte, pour les utilisateurs "
                + "sans application OTP ni clé de sécurité. Nécessite le SMTP du realm.";
    }

    @Override
    public String getReferenceCategory() {
        return "email-code";
    }

    @Override
    public boolean isConfigurable() {
        return true;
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
        return CONFIG;
    }

    @Override
    public void init(Config.Scope config) {
    }

    @Override
    public void postInit(KeycloakSessionFactory factory) {
    }

    @Override
    public void close() {
    }
}

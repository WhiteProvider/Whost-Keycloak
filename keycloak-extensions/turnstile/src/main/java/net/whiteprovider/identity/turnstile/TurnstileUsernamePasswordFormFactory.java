package net.whiteprovider.identity.turnstile;

import org.keycloak.Config;
import org.keycloak.authentication.Authenticator;
import org.keycloak.authentication.authenticators.browser.UsernamePasswordFormFactory;
import org.keycloak.models.KeycloakSession;

public class TurnstileUsernamePasswordFormFactory extends UsernamePasswordFormFactory {

    public static final String PROVIDER_ID = "wp-turnstile-username-password-form";

    private TurnstileUsernamePasswordForm authenticator = new TurnstileUsernamePasswordForm(TurnstileConfig.fromEnvironment());

    @Override
    public void init(Config.Scope scope) {
        authenticator = new TurnstileUsernamePasswordForm(TurnstileConfig.fromEnvironment());
    }

    @Override
    public Authenticator create(KeycloakSession session) {
        return authenticator;
    }

    @Override
    public String getId() {
        return PROVIDER_ID;
    }

    @Override
    public String getDisplayType() {
        return "Username Password Form + Turnstile (WhiteProvider)";
    }

    @Override
    public String getHelpText() {
        return "Formulaire identifiant / mot de passe natif, précédé d'une vérification Cloudflare Turnstile "
                + "côté serveur (variables TURNSTILE_SITE_KEY, TURNSTILE_SECRET, TURNSTILE_HOSTNAMES).";
    }
}

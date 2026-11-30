package net.whiteprovider.identity.session;

import org.keycloak.Config;
import org.keycloak.authentication.RequiredActionContext;
import org.keycloak.authentication.RequiredActionFactory;
import org.keycloak.authentication.RequiredActionProvider;
import org.keycloak.events.Details;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;
import org.keycloak.sessions.AuthenticationSessionModel;

public final class PersistentBrowserSession implements RequiredActionFactory, RequiredActionProvider {

    @Override
    public String getId() {
        return "wp-persistent-browser-session";
    }

    @Override
    public String getDisplayText() {
        return "Persistent Browser Session (WhiteProvider)";
    }

    @Override
    public RequiredActionProvider create(KeycloakSession session) {
        return this;
    }

    @Override
    public void evaluateTriggers(RequiredActionContext context) {
        AuthenticationSessionModel authenticationSession = context.getAuthenticationSession();
        // Keycloak evaluates required-action triggers before creating the user session.
        // Browser logins have a redirect URI, including brokered logins. Direct grants do not.
        if (context.getRealm().isRememberMe() && authenticationSession.getRedirectUri() != null) {
            authenticationSession.setAuthNote(Details.REMEMBER_ME, "true");
        }
    }

    @Override
    public void requiredActionChallenge(RequiredActionContext context) {
        context.success();
    }

    @Override
    public void processAction(RequiredActionContext context) {
        context.success();
    }

    @Override
    public void init(Config.Scope config) {}

    @Override
    public void postInit(KeycloakSessionFactory factory) {}

    @Override
    public void close() {}
}

package net.whiteprovider.identity.session;

import java.util.Set;

import org.keycloak.Config;
import org.keycloak.authentication.AuthenticatorUtil;
import org.keycloak.authentication.RequiredActionContext;
import org.keycloak.authentication.RequiredActionFactory;
import org.keycloak.authentication.RequiredActionProvider;
import org.keycloak.models.Constants;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;
import org.keycloak.protocol.oidc.OIDCLoginProtocol;
import org.keycloak.services.managers.AuthenticationManager;
import org.keycloak.sessions.AuthenticationSessionModel;
import org.keycloak.util.TokenUtil;

public final class SsoContinue implements RequiredActionFactory, RequiredActionProvider {

    private static final String CONTINUED = "wp-sso-continued";
    private static final Set<String> INTERNAL_CLIENTS = Set.of(Constants.ACCOUNT_MANAGEMENT_CLIENT_ID,
            Constants.ACCOUNT_CONSOLE_CLIENT_ID, Constants.ADMIN_CONSOLE_CLIENT_ID);

    @Override
    public String getId() {
        return "wp-sso-continue";
    }

    @Override
    public String getDisplayText() {
        return "SSO Sign-In Transition (WhiteProvider)";
    }

    @Override
    public RequiredActionProvider create(KeycloakSession session) {
        return this;
    }

    @Override
    public void evaluateTriggers(RequiredActionContext context) {
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        String prompt = authSession.getClientNote(OIDCLoginProtocol.PROMPT_PARAM);
        if (authSession.getAuthNote(CONTINUED) == null
                && OIDCLoginProtocol.LOGIN_PROTOCOL.equals(authSession.getProtocol())
                && "code".equals(authSession.getClientNote(OIDCLoginProtocol.RESPONSE_TYPE_PARAM))
                && authSession.getClientNote(Constants.KC_ACTION) == null
                && !TokenUtil.hasPrompt(prompt, OIDCLoginProtocol.PROMPT_VALUE_NONE)
                && !INTERNAL_CLIENTS.contains(authSession.getClient().getClientId())
                && AuthenticatorUtil.isSSOAuthentication(authSession)) {
            authSession.addRequiredAction(getId());
        }
    }

    @Override
    public void requiredActionChallenge(RequiredActionContext context) {
        context.challenge(context.form().createForm("wp-sso-continue.ftl"));
    }

    @Override
    public void processAction(RequiredActionContext context) {
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        var active = AuthenticationManager.authenticateIdentityCookie(context.getSession(), context.getRealm(), true);
        if (active == null || !AuthenticatorUtil.isSSOAuthentication(authSession)
                || !context.getUser().getId().equals(active.user().getId())
                || !authSession.getParentSession().getId().equals(active.session().getId())) {
            context.failure();
            return;
        }

        // Keycloak evaluates required actions again after the POST, before issuing the code.
        authSession.setAuthNote(CONTINUED, "true");
        context.success();
    }

    @Override
    public void init(Config.Scope config) {}

    @Override
    public void postInit(KeycloakSessionFactory factory) {}

    @Override
    public void close() {}
}

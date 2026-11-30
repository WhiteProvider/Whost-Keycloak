package net.whiteprovider.identity.turnstile;

import jakarta.ws.rs.core.MultivaluedHashMap;
import jakarta.ws.rs.core.MultivaluedMap;
import jakarta.ws.rs.core.Response;
import org.keycloak.authentication.AuthenticationFlowContext;
import org.keycloak.authentication.authenticators.browser.UsernamePasswordForm;
import org.keycloak.forms.login.LoginFormsProvider;

/**
 * « Username Password Form » natif de Keycloak, précédé d'une vérification Turnstile. La validation de
 * l'identifiant, du mot de passe, la détection de force brute et les messages restent ceux de Keycloak.
 *
 * <p>Un échec Turnstile renvoie le formulaire sans compter d'échec de connexion : un robot ne peut pas
 * bloquer le compte d'un utilisateur sans résoudre le défi.
 */
public class TurnstileUsernamePasswordForm extends UsernamePasswordForm {

    static final String ACTION = "login";

    private final TurnstileConfig config;

    public TurnstileUsernamePasswordForm(TurnstileConfig config) {
        this.config = config;
    }

    @Override
    public void authenticate(AuthenticationFlowContext context) {
        TurnstileVerifier.allowChallengeFrame(context.getSession());
        super.authenticate(context);
    }

    @Override
    public void action(AuthenticationFlowContext context) {
        TurnstileVerifier.allowChallengeFrame(context.getSession());
        MultivaluedMap<String, String> formData = context.getHttpRequest().getDecodedFormParameters();
        if (formData.containsKey("cancel")) {
            super.action(context);
            return;
        }

        String token = formData.getFirst(TurnstileVerifier.RESPONSE_FIELD);
        String remoteIp = context.getConnection().getRemoteAddr();
        if (!TurnstileVerifier.verify(context.getSession(), config, token, remoteIp, ACTION)) {
            context.getEvent().error(TurnstileVerifier.EVENT_ERROR);
            MultivaluedMap<String, String> kept = new MultivaluedHashMap<>(formData);
            kept.remove("password");
            kept.remove(TurnstileVerifier.RESPONSE_FIELD);
            LoginFormsProvider form = context.form().setFormData(kept);
            if (context.getUser() != null && isUserAlreadySetBeforeUsernamePasswordAuth(context)) {
                form.setAttribute("usernameHidden", true).setAttribute("registrationDisabled", true);
            }
            Response challenge = withTurnstile(form)
                    .setError(TurnstileVerifier.FAILED_MESSAGE)
                    .createLoginUsernamePassword();
            context.challenge(challenge);
            return;
        }
        super.action(context);
    }

    @Override
    protected Response challenge(AuthenticationFlowContext context, MultivaluedMap<String, String> formData) {
        LoginFormsProvider forms = context.form();
        if (!formData.isEmpty()) {
            forms.setFormData(formData);
        }
        return withTurnstile(forms).createLoginUsernamePassword();
    }

    @Override
    protected Response createLoginForm(LoginFormsProvider form) {
        return super.createLoginForm(withTurnstile(form));
    }

    private LoginFormsProvider withTurnstile(LoginFormsProvider form) {
        return TurnstileVerifier.withWidget(form, config, ACTION);
    }
}

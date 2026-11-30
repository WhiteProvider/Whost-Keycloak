<#-- Rendu de secours pour les thèmes Keycloak d'origine. Les thèmes wp-* fournissent leur propre page. -->
<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('emailCode'); section>
    <#if section="header">
        ${msg("wpEmailCodeTitle")}
    <#elseif section="form">
        <p>${msg("wpEmailCodeHint", wpEmailCodeAddress, wpEmailCodeTtl)}</p>
        <form id="kc-email-code-form" class="${properties.kcFormClass!}" action="${url.loginAction}" method="post">
            <div class="${properties.kcFormGroupClass!}">
                <div class="${properties.kcLabelWrapperClass!}">
                    <label for="emailCode" class="${properties.kcLabelClass!}">${msg("wpEmailCodeLabel")}</label>
                </div>
                <div class="${properties.kcInputWrapperClass!}">
                    <input id="emailCode" name="emailCode" type="text" inputmode="numeric" autocomplete="one-time-code"
                           class="${properties.kcInputClass!}" autofocus dir="ltr"
                           aria-invalid="<#if messagesPerField.existsError('emailCode')>true</#if>" />
                    <#if messagesPerField.existsError('emailCode')>
                        <span id="input-error-email-code" class="${properties.kcInputErrorMessageClass!}" aria-live="polite">
                            ${kcSanitize(messagesPerField.get('emailCode'))?no_esc}
                        </span>
                    </#if>
                </div>
            </div>
            <div id="kc-form-buttons" class="${properties.kcFormButtonsClass!}">
                <input class="${properties.kcButtonClass!} ${properties.kcButtonPrimaryClass!} ${properties.kcButtonBlockClass!} ${properties.kcButtonLargeClass!}"
                       name="login" id="kc-login" type="submit" value="${msg("doLogIn")}" />
            </div>
        </form>
        <form id="kc-email-code-resend-form" action="${url.loginAction}" method="post">
            <input type="hidden" name="resend" value="on" />
            <input class="${properties.kcButtonClass!} ${properties.kcButtonDefaultClass!} ${properties.kcButtonBlockClass!}"
                   id="kc-email-code-resend" type="submit" value="${msg("wpEmailCodeResend")}" />
        </form>
    </#if>
</@layout.registrationLayout>

<#--
  This file has been claimed for ownership from @keycloakify/email-native version 260007.0.0.
  To relinquish ownership and restore this file to its original content, run the following command:

  $ npx keycloakify own --path "email/html/template.ftl" --revert
-->
<#--
  Gabarit commun des e-mails WhiteProvider Identity : en-tête et pied de page
  aux couleurs de la marque autour du contenu natif de Keycloak (inchangé).
  Les couleurs et noms doivent rester alignés sur `src/themes/*.ts`
  (vérifié par `src/test/emailTemplate.test.ts`).
  Styles en ligne uniquement, aucune image ni ressource distante.
-->
<#assign wpThemeName = xKeycloakify.themeName>
<#if wpThemeName == "wp-nexora">
    <#assign wpBrand = { "name": "NEXORA", "subtitle": "ERP", "primary": "#3730a3", "primaryForeground": "#ffffff", "websites": "", "support": "support@whiteprovider.pf" }>
<#elseif wpThemeName == "wp-whiteprovider">
    <#assign wpBrand = { "name": "WhiteProvider & Altys Systems", "subtitle": "", "primary": "#0a0a0b", "primaryForeground": "#ffffff", "websites": "www.whiteprovider.pf · www.altyssystems.net", "support": "support@whiteprovider.pf · support@altyssystems.net" }>
<#else>
    <#assign wpBrand = { "name": realmName!"", "subtitle": "", "primary": "#18181b", "primaryForeground": "#ffffff", "websites": "", "support": "" }>
</#if>
<#assign wpIsFrench = ((locale.language)!"fr") == "fr">

<#macro emailLayout>
<!DOCTYPE html>
<html<#if locale??> lang="${locale.language}"</#if>>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <style>
        .wp-content a { color: ${wpBrand.primary}; font-weight: 600; }
        .wp-content p { margin: 0 0 16px; }
    </style>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f5; -webkit-text-size-adjust:100%;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f5;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
                    <tr>
                        <td style="padding:0 4px 16px; font-family:-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                            <span style="display:inline-block; padding:6px 10px; border-radius:8px; background-color:${wpBrand.primary}; color:${wpBrand.primaryForeground}; font-size:15px; font-weight:700; letter-spacing:0.02em;">${wpBrand.name}</span>
                            <#if wpBrand.subtitle?has_content>
                                <span style="margin-left:8px; color:#52525b; font-size:13px;">${wpBrand.subtitle}</span>
                            </#if>
                        </td>
                    </tr>
                    <tr>
                        <td class="wp-content" style="padding:32px; background-color:#ffffff; border:1px solid #e4e4e7; border-top:4px solid ${wpBrand.primary}; border-radius:12px; font-family:-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size:15px; line-height:24px; color:#18181b;">
                            <#nested>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 4px 0; font-family:-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size:12px; line-height:18px; color:#71717a;">
                            <#if wpIsFrench>
                                Cet e-mail a été envoyé automatiquement<#if wpBrand.name?has_content> par ${wpBrand.name}</#if>. Merci de ne pas y répondre.<br>
                                Nous ne vous demanderons jamais votre mot de passe par e-mail.
                                <#if wpBrand.websites?has_content><br>Plus d'informations : ${wpBrand.websites}</#if>
                                <#if wpBrand.support?has_content><br>Support : ${wpBrand.support}</#if>
                            <#else>
                                This email was sent automatically<#if wpBrand.name?has_content> by ${wpBrand.name}</#if>. Please do not reply.<br>
                                We will never ask for your password by email.
                                <#if wpBrand.websites?has_content><br>More information: ${wpBrand.websites}</#if>
                                <#if wpBrand.support?has_content><br>Support: ${wpBrand.support}</#if>
                            </#if>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
</#macro>

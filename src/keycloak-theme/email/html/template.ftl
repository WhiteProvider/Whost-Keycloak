<#--
  Gabarit Whost inspiré du layout d'e-mail Brasserie Hoa.
  Le contenu et les traductions de Keycloak sont fournis par les modèles appelants.
  Les tables de présentation et les styles en ligne couvrent les clients de messagerie.
-->
<#assign whostBrand = "WhiteProvider & Altys Systems">
<#assign whostLanguage = (locale.language)!"fr">
<#assign whostIsFrench = whostLanguage == "fr">

<#macro emailLayout title="" codeEmail=false>
<!DOCTYPE html>
<html lang="${whostLanguage}" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
    <meta name="color-scheme" content="light only">
    <meta name="supported-color-schemes" content="light">
    <title>${title?has_content?then(title, whostBrand)}</title>
    <!--[if mso]>
    <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
    <![endif]-->
    <style>
        :root { color-scheme: light only; }
        table { border-collapse: collapse; mso-table-lspace: 0; mso-table-rspace: 0; }
        .whost-content p { margin: 0 0 16px; }
        .whost-content a {
            display: block; padding: 14px 20px; border-radius: 10px; background-color: #111111;
            color: #FFFFFF; font-weight: bold; text-align: center; text-decoration: underline;
            overflow-wrap: anywhere;
        }
        .whost-code-email p > b:only-child {
            display: block; padding: 20px 12px; border: 1px solid #EADFC9; border-radius: 14px;
            background-color: #F7F7F4; font-size: 30px; line-height: 38px; letter-spacing: 6px;
            text-align: center;
        }
        @media only screen and (max-width: 620px) {
            .whost-outer { padding: 16px 10px !important; }
            .whost-pad { padding-left: 22px !important; padding-right: 22px !important; }
            .whost-title { font-size: 25px !important; line-height: 32px !important; }
            .whost-code { font-size: 26px !important; letter-spacing: 6px !important; }
        }
    </style>
</head>
<body style="margin:0; padding:0; width:100%; background-color:#F2F2EF; -webkit-text-size-adjust:100%;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F2F2EF" style="background-color:#F2F2EF;">
        <tr>
            <td align="center" class="whost-outer" style="padding:32px 12px;">
                <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:600px; margin:0 auto;">
                    <tr>
                        <td bgcolor="#FFFFFF" style="background-color:#FFFFFF; border:1px solid #E7E5DF; border-radius:16px; overflow:hidden;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
                                <tr>
                                    <td height="6" bgcolor="#C8943F" style="height:6px; background-color:#C8943F; font-size:0; line-height:0;">&nbsp;</td>
                                </tr>
                                <tr>
                                    <td align="center" class="whost-pad" style="padding:32px 40px 4px; font-family:Arial, Helvetica, sans-serif;">
                                        <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                                            <tr>
                                                <td valign="middle" style="padding-right:12px; border-right:1px solid #E7E5DF;">
                                                    <img src="${url.resourcesUrl}/img/whiteprovider/logo.png" alt="" width="54" height="32" style="display:block; border:0;">
                                                </td>
                                                <td valign="middle" style="padding-left:12px;">
                                                    <img src="${url.resourcesUrl}/img/altys/logo.png" alt="" width="45" height="32" style="display:block; border:0;">
                                                </td>
                                            </tr>
                                        </table>
                                        <span style="display:block; color:#111111; padding-top:10px; font-size:15px; line-height:21px; font-weight:bold;">${whostBrand}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td class="whost-pad whost-content<#if codeEmail> whost-code-email</#if>" style="padding:28px 40px 32px; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:26px; color:#111111;">
                                        <#if title?has_content>
                                            <h1 class="whost-title" style="margin:0 0 20px; font-family:Arial, Helvetica, sans-serif; font-size:30px; line-height:38px; font-weight:bold; color:#111111;">${title}</h1>
                                        </#if>
                                        <#nested>
                                    </td>
                                </tr>
                                <tr>
                                    <td bgcolor="#111111" class="whost-pad" style="padding:28px 40px; background-color:#111111; font-family:Arial, Helvetica, sans-serif;">
                                        <p style="margin:0 0 12px; color:#FFFFFF; font-size:18px; line-height:22px; font-weight:bold;">${whostBrand}</p>
                                        <p style="margin:0 0 16px; color:#E5E2D9; font-size:13px; line-height:20px;">
                                            <a href="https://www.whiteprovider.pf/" style="color:#E5E2D9; text-decoration:underline;">whiteprovider.pf</a>
                                            &nbsp;·&nbsp;
                                            <a href="https://www.altyssystems.net/" style="color:#E5E2D9; text-decoration:underline;">altyssystems.net</a>
                                        </p>
                                        <p style="margin:0; padding-top:16px; border-top:1px solid #383630; color:#BDBDB7; font-size:12px; line-height:18px;">
                                            <#if whostIsFrench>
                                                Cet e-mail a été envoyé automatiquement. Nous ne vous demanderons jamais votre mot de passe par e-mail.
                                            <#else>
                                                This email was sent automatically. We will never ask for your password by email.
                                            </#if>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding:20px 12px 0; color:#5E5A52; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:20px;">
                            <a href="https://assistance.whost.app/" style="color:#111111; font-weight:bold; text-decoration:underline;"><#if whostIsFrench>Besoin d’aide ?<#else>Need help?</#if></a><br>
                            <a href="mailto:support@whiteprovider.pf" style="color:#111111; text-decoration:underline;">support@whiteprovider.pf</a>
                            &nbsp;·&nbsp;
                            <a href="mailto:support@altyssystems.net" style="color:#111111; text-decoration:underline;">support@altyssystems.net</a>
                        </td>
                    </tr>
                </table>
                <!--[if mso]></td></tr></table><![endif]-->
            </td>
        </tr>
    </table>
</body>
</html>
</#macro>

<#import "template.ftl" as layout>
<@layout.emailLayout>
<h1 class="whost-title" style="margin:0 0 20px; font-family:Arial, Helvetica, sans-serif; font-size:30px; line-height:38px; color:#111111;">${msg("wpEmailCodeSubject")}</h1>
${kcSanitize(msg("wpEmailCodeIntroHtml", realmName))?no_esc}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; margin:24px 0;">
    <tr>
        <td align="center" bgcolor="#F7F7F4" style="padding:20px 12px; background-color:#F7F7F4; border:1px solid #EADFC9; border-radius:14px;">
            <span class="whost-code" dir="ltr" style="display:inline-block; font-family:Arial, Helvetica, sans-serif; font-size:34px; line-height:40px; font-weight:bold; letter-spacing:8px; color:#111111;">${code}</span>
        </td>
    </tr>
</table>
${kcSanitize(msg("wpEmailCodeOutroHtml", ttlMinutes))?no_esc}
</@layout.emailLayout>

<#import "template.ftl" as layout>
<@layout.emailLayout>
${kcSanitize(msg("wpEmailCodeIntroHtml", realmName))?no_esc}
<p style="margin:8px 0 24px; font-family:'SFMono-Regular', Menlo, Consolas, monospace; font-size:30px; line-height:36px; font-weight:700; letter-spacing:8px;">${code}</p>
${kcSanitize(msg("wpEmailCodeOutroHtml", ttlMinutes))?no_esc}
</@layout.emailLayout>

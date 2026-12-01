<#import "template.ftl" as layout>
<@layout.registrationLayout; section>
    <#if section="header">
        ${msg("wpSsoContinueTitle")}
    <#elseif section="form">
        <p>${msg("wpSsoContinueDescription")}</p>
        <form action="${url.loginAction}" method="post">
            <button class="${properties.kcButtonClass!} ${properties.kcButtonPrimaryClass!}" type="submit">
                ${msg("wpSsoContinueNow")}
            </button>
        </form>
    </#if>
</@layout.registrationLayout>

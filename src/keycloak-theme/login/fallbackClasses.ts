import type { ClassKey } from "keycloakify/login";
import { inputBaseClasses } from "@/components/FormField";

/**
 * Rendu de secours des pages Keycloak sans page dédiée (register, codes de
 * récupération, consentement OAuth, device flow, X.509, organisations…).
 *
 * Avec `doUseDefaultCss={false}`, Keycloakify n'injecte aucune feuille
 * PatternFly et `kcClsx` ne renvoie que les classes ci-dessous :
 * les pages officielles restent fonctionnelles (mêmes champs, mêmes actions)
 * avec l'apparence du design system.
 */
const button =
    "inline-flex h-11 w-full items-center justify-center gap-2 rounded-control px-5 text-[0.9375rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:opacity-60 cursor-pointer";

export const fallbackClasses = {
    kcFormClass: "flex flex-col gap-5",
    kcFormGroupClass: "flex flex-col gap-1.5",
    kcFormGroupHeader: "text-sm font-semibold text-foreground",
    kcLabelWrapperClass: "flex items-baseline gap-1 text-sm",
    kcLabelClass: "text-sm font-medium text-foreground",
    kcInputWrapperClass: "flex flex-col gap-1.5",
    kcInputClass: `${inputBaseClasses} h-11`,
    kcTextareaClass: `${inputBaseClasses} min-h-24 py-2.5`,
    kcInputGroup: "relative flex items-center [&>input]:pe-11",
    kcInputErrorMessageClass: "text-[0.8125rem] leading-5 text-danger",
    kcInputHelperTextBeforeClass: "text-[0.8125rem] text-foreground-subtle",
    kcInputHelperTextAfterClass: "text-[0.8125rem] text-foreground-subtle",
    kcInputClassRadio: "flex items-center gap-2 text-sm",
    kcInputClassCheckbox: "flex items-center gap-2 text-sm",
    kcInputClassRadioInput: "size-4 accent-[var(--wp-primary)]",
    kcInputClassCheckboxInput: "size-4 accent-[var(--wp-primary)]",
    kcInputClassRadioLabel: "text-foreground-muted",
    kcInputClassCheckboxLabel: "text-foreground-muted",
    kcInputClassRadioCheckboxLabelDisabled: "opacity-60",
    kcCheckboxInputClass: "size-4 accent-[var(--wp-primary)]",
    kcFormPasswordVisibilityButtonClass:
        "absolute end-1.5 inline-flex size-8 items-center justify-center rounded-[calc(var(--wp-radius)-2px)] text-foreground-subtle hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    kcFormPasswordVisibilityIconShow: "wp-icon-eye",
    kcFormPasswordVisibilityIconHide: "wp-icon-eye-off",

    kcFormSettingClass: "flex flex-col gap-3",
    kcFormOptionsClass: "flex flex-col gap-3",
    kcFormOptionsWrapperClass: "flex items-center justify-between gap-3 text-sm",
    kcFormButtonsClass: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end [&>*]:sm:w-auto",

    kcButtonClass: button,
    kcButtonPrimaryClass:
        "bg-primary text-primary-foreground shadow-sm hover:bg-[color-mix(in_oklab,var(--wp-primary)_88%,var(--wp-background))]",
    kcButtonDefaultClass: "border border-border bg-surface text-foreground shadow-xs hover:bg-surface-hover",
    kcButtonSecondaryClass:
        "border border-border bg-surface text-foreground shadow-xs hover:bg-surface-hover",
    kcButtonBlockClass: "w-full",
    kcButtonLargeClass: "",

    kcFormSocialAccountSectionClass: "flex flex-col gap-3",
    kcFormSocialAccountListClass: "flex flex-col gap-2",
    kcFormSocialAccountListGridClass: "grid grid-cols-2 gap-2",
    kcFormSocialAccountListButtonClass:
        "flex h-11 w-full items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-[0.9375rem] font-medium text-foreground no-underline shadow-xs hover:bg-surface-hover",
    kcFormSocialAccountGridItem: "",
    kcFormSocialAccountNameClass: "truncate",

    kcSelectAuthListClass: "flex flex-col gap-2",
    kcSelectAuthListItemClass:
        "flex w-full items-center gap-3 rounded-control border border-border bg-surface p-3.5 text-start transition-colors hover:border-border-strong hover:bg-surface-hover",
    kcSelectAuthListItemIconClass: "hidden",
    kcSelectAuthListItemBodyClass: "flex min-w-0 flex-1 flex-col",
    kcSelectAuthListItemHeadingClass: "text-sm font-medium text-foreground",
    kcSelectAuthListItemDescriptionClass: "text-[0.8125rem] text-foreground-muted",
    kcSelectAuthListItemFillClass: "hidden",
    kcSelectAuthListItemArrowClass: "hidden",
    kcSelectAuthListItemTitle: "text-sm font-medium text-foreground",

    kcRecoveryCodesWarning: "rounded-control border border-warning-border bg-warning-surface p-3 text-sm",
    kcRecoveryCodesList:
        "grid grid-cols-2 gap-x-6 gap-y-1 rounded-control border border-border bg-surface-muted p-4 font-mono text-sm tracking-wider",
    kcRecoveryCodesActions: "flex gap-2",
    kcRecoveryCodesConfirmation: "flex items-center gap-2 text-sm",

    kcLoginOTPListClass:
        "flex cursor-pointer items-center gap-3 rounded-control border border-border bg-surface p-3 text-sm hover:bg-surface-hover",
    kcLoginOTPListInputClass: "peer sr-only",
    kcLoginOTPListItemHeaderClass: "flex items-center gap-2",
    kcLoginOTPListItemTitleClass: "font-medium text-foreground",

    kcAlertClass: "flex gap-3 rounded-control border border-border bg-surface-muted px-3.5 py-3 text-sm",
    kcAlertTitleClass: "text-foreground",
    kcSignUpClass: "text-center text-sm text-foreground-muted",
    kcInfoAreaWrapperClass: "",
    kcContentWrapperClass: "flex flex-col gap-1",
    kcSrOnlyClass: "sr-only"
} satisfies { [key in ClassKey]?: string };

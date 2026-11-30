/**
 * This file has been claimed for ownership from @keycloakify/keycloak-account-ui version 260700.0.3.
 */

import { ArrowUpRight, ChevronDown, LifeBuoy, LogOut, Menu, UserRound } from "lucide-react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { getAccountBrand } from "@/account-branding/accountBrand";
import {
    Button,
    Dropdown,
    DropdownItem,
    DropdownList,
    Masthead,
    PageToggleButton
} from "../../shared/@patternfly/react-core";
import { label, useEnvironment } from "../../shared/keycloak-ui-shared";
import type { AccountEnvironment } from "..";
import { LogoutCountdown } from "./LogoutCountdown";

export const Header = () => {
    const { environment, keycloak } = useEnvironment<AccountEnvironment>();
    const { t, i18n } = useTranslation();
    const { search } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogout, setShowLogout] = useState(false);
    const closeLogout = useCallback(() => setShowLogout(false), []);

    const brand = getAccountBrand();
    const logo = brand?.logo;
    const brandName = brand?.productName;
    const supportUrl = brand?.support?.url;
    const accountTitle = t("wpAccountTitle", {
        defaultValue: i18n.resolvedLanguage?.startsWith("fr") ? "Espace compte" : "Account"
    });
    const brandContent = (
        <>
            {logo ? (
                logo.accountMasthead ? (
                    <img
                        className="wp-account-brand-lockup"
                        src={logo.accountMasthead}
                        alt={brandName ?? ""}
                    />
                ) : (
                    <>
                        <img className="wp-account-brand-mark" src={logo.light} alt={brandName ?? ""} />
                        {logo.dark && (
                            <img
                                className="wp-account-brand-mark-dark"
                                src={logo.dark}
                                alt={brandName ?? ""}
                            />
                        )}
                    </>
                )
            ) : (
                <span className="wp-account-brand-symbol">
                    <UserRound aria-hidden="true" size={19} />
                </span>
            )}
            <span className="wp-account-brand-title">
                {logo && !logo.includesWordmark && !logo.accountMasthead ? (
                    <>
                        <strong aria-hidden="true">{brandName}</strong>
                        <span>{accountTitle}</span>
                    </>
                ) : (
                    <strong>{accountTitle}</strong>
                )}
            </span>
        </>
    );
    const home =
        environment.logoUrl && environment.logoUrl !== "/"
            ? environment.logoUrl
            : `${new URL(environment.baseUrl).pathname}${search}`;

    const user = keycloak.idTokenParsed;
    const name: string | undefined =
        [user?.given_name, user?.family_name].filter(Boolean).join(" ") || user?.preferred_username;
    const initials = name
        ?.split(/[\s_-]+/u)
        .slice(0, 2)
        .map(part => Array.from(part)[0])
        .join("")
        .toLocaleUpperCase();

    return (
        <>
            <Masthead className="wp-account-header" backgroundColor="light" data-testid="page-header">
                <div className="wp-account-header-start">
                    <PageToggleButton
                        className="wp-account-nav-toggle"
                        variant="plain"
                        aria-label={t("navigation", { defaultValue: "Navigation" })}
                        aria-controls="page-sidebar"
                    >
                        <Menu aria-hidden="true" size={21} />
                    </PageToggleButton>
                    {home.startsWith("/") && !home.startsWith("//") ? (
                        <Link className="wp-account-brand" to={home}>
                            {brandContent}
                        </Link>
                    ) : (
                        <a className="wp-account-brand" href={home}>
                            {brandContent}
                        </a>
                    )}
                </div>

                <div className="wp-account-header-actions">
                    {environment.referrerUrl && (
                        <Button
                            className="wp-account-referrer"
                            data-testid="referrer-link"
                            component="a"
                            href={environment.referrerUrl.replace("_hash_", "#")}
                            variant="link"
                            icon={<ArrowUpRight aria-hidden="true" size={16} />}
                            iconPosition="right"
                        >
                            {t("backTo", {
                                app: label(t, environment.referrerName, environment.referrerUrl)
                            })}
                        </Button>
                    )}
                    <Dropdown
                        isOpen={menuOpen}
                        onOpenChange={setMenuOpen}
                        onSelect={() => setMenuOpen(false)}
                        popperProps={{ position: "right" }}
                        toggle={ref => (
                            <button
                                className="wp-account-user"
                                data-testid="options-toggle"
                                ref={ref}
                                type="button"
                                onClick={() => setMenuOpen(open => !open)}
                                aria-haspopup="menu"
                                aria-expanded={menuOpen}
                            >
                                <span className="wp-account-avatar" aria-hidden="true">
                                    {initials || <UserRound size={17} />}
                                </span>
                                <span className="wp-account-user-name">{name || t("unknownUser")}</span>
                                <ChevronDown
                                    className="wp-account-user-chevron"
                                    aria-hidden="true"
                                    size={15}
                                />
                            </button>
                        )}
                    >
                        <DropdownList>
                            {supportUrl !== undefined && (
                                <DropdownItem
                                    to={supportUrl}
                                    isExternalLink
                                    rel="noopener noreferrer"
                                    icon={<LifeBuoy size={16} aria-hidden="true" />}
                                >
                                    {t("wpNeedHelp", {
                                        defaultValue: i18n.resolvedLanguage?.startsWith("fr")
                                            ? "Besoin d’aide ?"
                                            : "Need help?"
                                    })}
                                </DropdownItem>
                            )}
                            <DropdownItem
                                icon={<LogOut size={16} aria-hidden="true" />}
                                onClick={() => setShowLogout(true)}
                            >
                                {t("signOut")}
                            </DropdownItem>
                        </DropdownList>
                    </Dropdown>
                </div>
            </Masthead>
            {showLogout && <LogoutCountdown onClose={closeLogout} />}
        </>
    );
};

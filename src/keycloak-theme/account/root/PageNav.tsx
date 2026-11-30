/**
 * This file has been claimed for ownership from @keycloakify/keycloak-account-ui version 260700.0.3.
 * To relinquish ownership and restore this file to its original content, run the following command:
 *
 * $ npx keycloakify own --path "account/root/PageNav.tsx" --revert
 */

/* eslint-disable */

// @ts-nocheck

import {
    AppWindow,
    BadgeCheck,
    Building2,
    FolderKey,
    ShieldCheck,
    UserRound,
    UsersRound
} from "lucide-react";
import { mainPageContentId, useEnvironment } from "../../shared/keycloak-ui-shared";
import {
    Nav,
    NavExpandable,
    NavItem,
    NavList,
    PageContext,
    PageSidebar,
    PageSidebarBody,
    Spinner
} from "../../shared/@patternfly/react-core";
import {
    PropsWithChildren,
    MouseEvent as ReactMouseEvent,
    Suspense,
    useContext,
    useMemo,
    useState
} from "react";
import { useTranslation } from "react-i18next";
import { matchPath, useHref, useLinkClickHandler, useLocation } from "react-router-dom";

import fetchContentJson from "../content/fetchContent";
import type { TFuncKey } from "../i18n-type";
import type { AccountEnvironment, Feature } from "..";
import { usePromise } from "../utils/usePromise";

type RootMenuItem = {
    id?: string;
    label: TFuncKey;
    path: string;
    isVisible?: keyof Feature;
    modulePath?: string;
};

type MenuItemWithChildren = {
    label: TFuncKey;
    children: MenuItem[];
    isVisible?: keyof Feature;
};

export type MenuItem = RootMenuItem | MenuItemWithChildren;

const menuIcons = {
    personalInfo: UserRound,
    accountSecurity: ShieldCheck,
    applications: AppWindow,
    verifiableCredentials: BadgeCheck,
    organizations: Building2,
    groups: UsersRound,
    resources: FolderKey
};

export const PageNav = () => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>();
    const context = useEnvironment<AccountEnvironment>();
    const { t } = useTranslation();

    usePromise(signal => fetchContentJson({ signal, context }), setMenuItems);
    return (
        <PageSidebar className="wp-account-sidebar" theme="light">
            <PageSidebarBody>
                <Nav aria-label={t("navigation", { defaultValue: "Navigation" })}>
                    <NavList>
                        <Suspense fallback={<Spinner />}>
                            {menuItems
                                ?.filter(menuItem =>
                                    menuItem.isVisible
                                        ? context.environment.features[menuItem.isVisible]
                                        : true
                                )
                                .map(menuItem => (
                                    <NavMenuItem key={menuItem.label as string} menuItem={menuItem} />
                                ))}
                        </Suspense>
                    </NavList>
                </Nav>
            </PageSidebarBody>
        </PageSidebar>
    );
};

type NavMenuItemProps = {
    menuItem: MenuItem;
};

function NavMenuItem({ menuItem }: NavMenuItemProps) {
    const { t } = useTranslation();
    const { environment } = useEnvironment<AccountEnvironment>();
    const { pathname } = useLocation();
    const Icon = Object.hasOwn(menuIcons, menuItem.label)
        ? menuIcons[menuItem.label as keyof typeof menuIcons]
        : undefined;
    const title = (
        <>
            {Icon && <Icon className="wp-account-nav-icon" aria-hidden="true" size={19} />}
            <span>{t(menuItem.label)}</span>
        </>
    );
    const isActive = useMemo(
        () => matchMenuItem(pathname, menuItem, environment.baseUrl),
        [pathname, menuItem, environment.baseUrl]
    );

    if ("path" in menuItem) {
        return (
            <NavLink path={menuItem.path} isActive={isActive}>
                {title}
            </NavLink>
        );
    }

    return (
        <NavExpandable data-testid={menuItem.label} title={title} isActive={isActive} isExpanded={isActive}>
            {menuItem.children
                .filter(menuItem => (menuItem.isVisible ? environment.features[menuItem.isVisible] : true))
                .map(child => (
                    <NavMenuItem key={child.label as string} menuItem={child} />
                ))}
        </NavExpandable>
    );
}

function getFullUrl(path: string, baseUrl: string) {
    return `${new URL(baseUrl).pathname}${path}`;
}

function matchMenuItem(currentPath: string, menuItem: MenuItem, baseUrl: string): boolean {
    if ("path" in menuItem) {
        return !!matchPath(getFullUrl(menuItem.path, baseUrl), currentPath);
    }

    return menuItem.children.some(child => matchMenuItem(currentPath, child, baseUrl));
}

type NavLinkProps = {
    path: string;
    isActive: boolean;
};

export const NavLink = ({ path, isActive, children }: PropsWithChildren<NavLinkProps>) => {
    const { environment } = useEnvironment<AccountEnvironment>();
    const { search } = useLocation();
    const { width, isSidebarOpen, onSidebarToggle } = useContext(PageContext);
    const menuItemPath = getFullUrl(path, environment.baseUrl) + search;
    const href = useHref(menuItemPath);
    const handleClick = useLinkClickHandler(menuItemPath);

    return (
        <NavItem
            to={href}
            isActive={isActive}
            onClick={event => {
                // PatternFly types the click as a list item event, but the handler is on the anchor.
                const linkEvent = event as unknown as ReactMouseEvent<HTMLAnchorElement>;
                handleClick(linkEvent);
                if (linkEvent.defaultPrevented && isSidebarOpen && width !== null && width < 1200) {
                    onSidebarToggle?.();
                    document.getElementById(mainPageContentId)?.focus();
                }
            }}
        >
            <a href={href} data-testid={path}>
                {children}
            </a>
        </NavItem>
    );
};

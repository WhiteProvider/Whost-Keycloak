/**
 * This file has been claimed for ownership from @keycloakify/keycloak-account-ui version 260700.0.3.
 * To relinquish ownership and restore this file to its original content, run the following command:
 *
 * $ npx keycloakify own --path "account/root/Root.tsx" --revert
 */

/* eslint-disable */

// @ts-nocheck

import {
    ErrorPage,
    useAlerts,
    useEnvironment,
    KeycloakContext,
    mainPageContentId
} from "../../shared/keycloak-ui-shared";
import { AlertVariant, Page, SkipToContent, Spinner } from "../../shared/@patternfly/react-core";
import { Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    createBrowserRouter,
    Navigate,
    Outlet,
    RouteObject,
    RouterProvider,
    useLocation
} from "react-router-dom";
import fetchContentJson from "../content/fetchContent";
import { type AccountEnvironment } from "..";
import { usePromise } from "../utils/usePromise";
import { Header } from "./Header";
import { MenuItem, PageNav } from "./PageNav";
import { routes } from "../routes";

function mapRoutes(context: KeycloakContext<AccountEnvironment>, content: MenuItem[]): RouteObject[] {
    return content
        .map(item => {
            if ("children" in item) {
                return mapRoutes(context, item.children);
            }

            // Do not add route disabled via feature flags
            if (item.isVisible && !context.environment.features[item.isVisible]) {
                return null;
            }

            return {
                ...item,
                element:
                    "path" in item ? routes.find(r => r.path === (item.id ?? item.path))?.element : undefined
            };
        })
        .filter(item => !!item)
        .flat();
}

function CatchAllRedirect() {
    const { t } = useTranslation();
    const { addAlert } = useAlerts();

    useEffect(() => {
        addAlert(t("pageNotFound"), AlertVariant.warning);
    }, [addAlert, t]);

    return <Navigate to="." replace />;
}

function AccountLayout() {
    const { t, i18n } = useTranslation();
    const { pathname, search } = useLocation();
    const skipLabel = t("wpSkipToContent", {
        defaultValue: i18n.resolvedLanguage?.startsWith("fr") ? "Aller au contenu" : "Skip to content"
    });

    return (
        <Page
            className="wp-account"
            header={<Header />}
            sidebar={<PageNav />}
            isManagedSidebar
            mainContainerId={mainPageContentId}
            skipToContent={
                <SkipToContent href={`${pathname}${search}#${mainPageContentId}`}>{skipLabel}</SkipToContent>
            }
        >
            <Suspense fallback={<Spinner />}>
                <Outlet />
            </Suspense>
        </Page>
    );
}

export const Root = () => {
    const context = useEnvironment<AccountEnvironment>();
    const [content, setContent] = useState<RouteObject[]>();

    usePromise(
        signal => fetchContentJson({ signal, context }),
        content => {
            setContent([
                {
                    path: decodeURIComponent(new URL(context.environment.baseUrl).pathname),
                    element: <AccountLayout />,
                    errorElement: <ErrorPage />,
                    children: [...mapRoutes(context, content), { path: "*", element: <CatchAllRedirect /> }]
                }
            ]);
        }
    );

    if (!content) {
        return <Spinner />;
    }
    return <RouterProvider router={createBrowserRouter(content)} />;
};

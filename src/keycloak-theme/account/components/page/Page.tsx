/**
 * This file has been claimed for ownership from @keycloakify/keycloak-account-ui version 260700.0.3.
 * To relinquish ownership and restore this file to its original content, run the following command:
 *
 * $ npx keycloakify own --path "account/components/page/Page.tsx" --revert
 */

import { ScanFace } from "lucide-react";
import { PageSection, Text, TextContent, Title } from "../../../shared/@patternfly/react-core";
import type { PropsWithChildren } from "react";

type PageProps = {
    title: string;
    description: string;
    variant?: "profile";
};

export const Page = ({ title, description, variant, children }: PropsWithChildren<PageProps>) => {
    const isProfile = variant === "profile";

    return (
        <div className={isProfile ? "wp-account-page wp-account-page--profile" : "wp-account-page"}>
            <PageSection className="wp-account-intro">
                <TextContent>
                    <Title headingLevel="h1" data-testid="page-heading">
                        {title}
                    </Title>
                    <Text component="p">{description}</Text>
                </TextContent>
                {isProfile && (
                    <div className="wp-account-identity-art" aria-hidden="true">
                        <div className="wp-account-identity-card">
                            <span className="wp-account-identity-icon">
                                <ScanFace size={31} strokeWidth={1.6} />
                            </span>
                            <span className="wp-account-identity-lines" />
                        </div>
                    </div>
                )}
            </PageSection>
            <PageSection className="wp-account-content">{children}</PageSection>
        </div>
    );
};

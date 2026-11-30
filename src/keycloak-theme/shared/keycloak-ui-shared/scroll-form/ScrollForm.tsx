/**
 * This file has been claimed for ownership from @keycloakify/keycloak-ui-shared version 260700.0.2.
 * To relinquish ownership and restore this file to its original content, run the following command:
 *
 * $ npx keycloakify own --path "shared/keycloak-ui-shared/scroll-form/ScrollForm.tsx" --revert
 */

/* eslint-disable */

// @ts-nocheck

import {
    Grid,
    GridItem,
    GridProps,
    JumpLinks,
    JumpLinksItem,
    PageSection
} from "../../@patternfly/react-core";
import { Fragment, ReactNode, useEffect, useMemo, useState } from "react";
import { FormPanel } from "./FormPanel";
import { ScrollPanel } from "./ScrollPanel";

import style from "./scroll-form.module.css";

export const mainPageContentId = "kc-main-content-page-container";

type ScrollSection = {
    title: string;
    panel: ReactNode;
    isHidden?: boolean;
};

type ScrollFormProps = GridProps & {
    label: string;
    sections: ScrollSection[];
    borders?: boolean;
};

const spacesToHyphens = (string: string): string => {
    return string.replace(/\s+/g, "-");
};

export const ScrollForm = ({ label, sections, borders = false, ...rest }: ScrollFormProps) => {
    const shownSections = useMemo(() => sections.filter(({ isHidden }) => !isHidden), [sections]);

    const [activeSection, setActiveSection] = useState(0);

    useEffect(() => {
        const scroller = document.getElementById(mainPageContentId);
        if (!scroller || shownSections.length < 2) return;

        const offset = 100;
        const updateActive = () => {
            const scrollTop = scroller.getBoundingClientRect().top + offset;
            let active = 0;
            shownSections.forEach(({ title }, index) => {
                const id = spacesToHyphens(title.toLowerCase());
                const el = document.getElementById(id);
                if (el && scrollTop >= el.getBoundingClientRect().top) {
                    active = index;
                }
            });
            setActiveSection(active);
        };

        updateActive();
        scroller.addEventListener("scroll", updateActive);
        return () => scroller.removeEventListener("scroll", updateActive);
    }, [shownSections]);

    return (
        <Grid hasGutter {...rest}>
            <GridItem md={8} sm={12}>
                {shownSections.map(({ title, panel }) => {
                    const scrollId = spacesToHyphens(title.toLowerCase());

                    return (
                        <Fragment key={title}>
                            {borders ? (
                                <FormPanel scrollId={scrollId} title={title} className={style.panel}>
                                    {panel}
                                </FormPanel>
                            ) : (
                                <ScrollPanel scrollId={scrollId} title={title}>
                                    {panel}
                                </ScrollPanel>
                            )}
                        </Fragment>
                    );
                })}
            </GridItem>
            {shownSections.length > 1 && (
                <GridItem md={4} sm={12} order={{ default: "-1", md: "1" }}>
                    <PageSection className={style.sticky}>
                        <JumpLinks isVertical label={label}>
                            {shownSections.map(({ title }, index) => {
                                const scrollId = spacesToHyphens(title.toLowerCase());
                                const href = `${window.location.pathname}${window.location.search}#${encodeURIComponent(scrollId)}`;
                                return (
                                    <JumpLinksItem
                                        key={title}
                                        href={href}
                                        isActive={activeSection === index}
                                        onClick={event => {
                                            const element = document.getElementById(scrollId);
                                            if (element) {
                                                event.preventDefault();
                                                element.focus({ preventScroll: true });
                                                element.scrollIntoView({ block: "start" });
                                            }
                                        }}
                                        data-testid={`jump-link-${scrollId}`}
                                    >
                                        {title}
                                    </JumpLinksItem>
                                );
                            })}
                        </JumpLinks>
                    </PageSection>
                </GridItem>
            )}
        </Grid>
    );
};

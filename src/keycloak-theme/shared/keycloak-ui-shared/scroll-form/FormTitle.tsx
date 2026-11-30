/**
 * This file has been claimed for ownership from @keycloakify/keycloak-ui-shared version 260700.0.2.
 * To relinquish ownership and restore this file to its original content, run the following command:
 *
 * $ npx keycloakify own --path "shared/keycloak-ui-shared/scroll-form/FormTitle.tsx" --revert
 */

/* eslint-disable */

// @ts-nocheck

import { Title, TitleProps } from "../../@patternfly/react-core";

import style from "./form-title.module.css";

type FormTitleProps = Omit<TitleProps, "headingLevel"> & {
    id?: string;
    title: string;
    headingLevel?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
};

export const FormTitle = ({ id, title, headingLevel = "h2", size = "xl", ...rest }: FormTitleProps) => (
    <Title
        headingLevel={headingLevel}
        size={size}
        className={style.title}
        id={id}
        tabIndex={id ? -1 : undefined}
        {...rest}
    >
        {title}
    </Title>
);

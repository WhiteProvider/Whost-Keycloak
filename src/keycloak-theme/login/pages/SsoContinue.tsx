import { useEffect, useRef } from "react";
import { LoadingIndicator, SecondaryButton } from "@/components";
import { useSubmitGuard } from "@/lib/useSubmitGuard";
import Template from "../Template";
import type { PageProps } from "./shared";

const CONTINUE_DELAY_MS = 1500;

function ContinueForm({ action, label }: { action: string; label: string }) {
    const formRef = useRef<HTMLFormElement>(null);
    const { isSubmitting, onSubmit } = useSubmitGuard();

    useEffect(() => {
        const timeout = window.setTimeout(() => formRef.current?.requestSubmit(), CONTINUE_DELAY_MS);
        return () => window.clearTimeout(timeout);
    }, []);

    return (
        <form ref={formRef} action={action} method="post" onSubmit={onSubmit}>
            <SecondaryButton type="submit" fullWidth={false} isLoading={isSubmitting}>
                {label}
            </SecondaryButton>
        </form>
    );
}

export default function SsoContinue({ kcContext, i18n }: PageProps<"wp-sso-continue.ftl">) {
    const { msg, msgStr } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            icon={<LoadingIndicator />}
            headerNode={msg("wpSsoContinueTitle")}
            subtitle={<span role="status">{msg("wpSsoContinueDescription")}</span>}
        >
            <ContinueForm action={kcContext.url.loginAction} label={msgStr("wpSsoContinueNow")} />
        </Template>
    );
}

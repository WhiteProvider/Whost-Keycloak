import { PrimaryButton, SecondaryButton } from "@/components";
import { FileTextIcon } from "@/components/icons";
import Template from "../Template";
import type { PageProps } from "./shared";

/** terms.ftl — action obligatoire TERMS_AND_CONDITIONS (accepter / refuser). */
export default function Terms(props: PageProps<"terms.ftl">) {
    const { kcContext, i18n } = props;
    const { url } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={false}
            displayMessage={false}
            icon={<FileTextIcon />}
            headerNode={msg("termsTitle")}
        >
            <div
                id="kc-terms-text"
                tabIndex={0}
                className="wp-prose max-h-72 overflow-y-auto rounded-control border border-border bg-surface-muted/60 p-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
            >
                {msg("termsText")}
            </div>
            <form action={url.loginAction} method="POST" className="flex flex-col gap-2">
                <PrimaryButton type="submit" name="accept" id="kc-accept" value={msgStr("doAccept")}>
                    {msg("doAccept")}
                </PrimaryButton>
                <SecondaryButton type="submit" name="cancel" id="kc-decline" value={msgStr("doDecline")}>
                    {msg("doDecline")}
                </SecondaryButton>
            </form>
        </Template>
    );
}

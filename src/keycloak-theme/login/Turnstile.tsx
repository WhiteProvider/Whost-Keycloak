import { useEffect, useRef, useState } from "react";
import { FieldError } from "@/components";

/**
 * Widget Cloudflare Turnstile, affiché uniquement quand l'extension Keycloak `whiteprovider-turnstile`
 * fournit `kcContext.wpTurnstileSiteKey`. Le jeton est envoyé avec le formulaire natif
 * (`cf-turnstile-response`) et vérifié par Keycloak auprès de Cloudflare : le navigateur n'appelle jamais
 * Siteverify et ne connaît pas la clé secrète.
 */

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
    render: (container: HTMLElement, options: Record<string, unknown>) => string | null | undefined;
    remove: (widgetId: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

let scriptPromise: Promise<TurnstileApi> | undefined;

function loadTurnstile(): Promise<TurnstileApi> {
    if (window.turnstile !== undefined) {
        return Promise.resolve(window.turnstile);
    }
    scriptPromise ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () =>
            window.turnstile !== undefined ? resolve(window.turnstile) : reject(new Error("turnstile"));
        script.onerror = () => {
            scriptPromise = undefined;
            script.remove();
            reject(new Error("turnstile"));
        };
        document.head.appendChild(script);
    });
    return scriptPromise;
}

const SUPPORTED_LANGUAGES = new Set(["fr", "en"]);

export type TurnstileWidgetProps = {
    siteKey: string;
    action: string;
    languageTag: string;
    unavailableMessage: string;
};

export function TurnstileWidget(props: TurnstileWidgetProps) {
    const { siteKey, action, languageTag, unavailableMessage } = props;
    const containerRef = useRef<HTMLDivElement>(null);
    const [isUnavailable, setIsUnavailable] = useState(false);

    useEffect(() => {
        let widgetId: string | undefined;
        let isCancelled = false;
        const language = languageTag.toLowerCase().split("-")[0];

        loadTurnstile()
            .then(api => {
                if (isCancelled || containerRef.current === null) {
                    return;
                }
                widgetId =
                    api.render(containerRef.current, {
                        sitekey: siteKey,
                        action,
                        language: SUPPORTED_LANGUAGES.has(language) ? language : "auto",
                        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
                        size: "flexible",
                        callback: () => setIsUnavailable(false),
                        "error-callback": () => {
                            setIsUnavailable(true);
                            return true;
                        }
                    }) ?? undefined;
            })
            .catch(() => {
                if (!isCancelled) {
                    setIsUnavailable(true);
                }
            });

        return () => {
            isCancelled = true;
            if (widgetId !== undefined) {
                window.turnstile?.remove(widgetId);
            }
        };
    }, [siteKey, action, languageTag]);

    return (
        <div className="flex flex-col gap-1.5">
            <div ref={containerRef} id="wp-turnstile" className="min-h-[65px]" />
            {isUnavailable && <FieldError id="wp-turnstile-error">{unavailableMessage}</FieldError>}
        </div>
    );
}

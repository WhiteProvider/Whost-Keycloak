type Pageview = { website: string; hostname: string; url: string; referrer: string };

declare global {
    interface Window {
        umami?: { track(pageview: Pageview): Promise<void> };
    }
}

export function startUmami(scriptUrl: string | undefined, websiteId: string | undefined): void {
    if (!scriptUrl?.startsWith("https://") || !websiteId) {
        return;
    }

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.referrerPolicy = "no-referrer";
    script.dataset.websiteId = websiteId;
    script.dataset.autoTrack = "false";
    script.addEventListener(
        "load",
        () => {
            // Les paramètres, le fragment et le référent peuvent contenir des jetons Keycloak.
            void Promise.resolve(
                window.umami?.track({
                    website: websiteId,
                    hostname: window.location.hostname,
                    url: window.location.pathname,
                    referrer: ""
                })
            ).catch(() => {});
        },
        { once: true }
    );
    document.head.appendChild(script);
}

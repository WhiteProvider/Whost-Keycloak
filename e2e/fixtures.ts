import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

export const UMAMI_ORIGIN = "https://umami.example.test";
export const UMAMI_WEBSITE_ID = "00000000-0000-4000-8000-000000000001";

export const test = base.extend<{ mockUmami: void }>({
    mockUmami: [
        async ({ context }, use) => {
            await context.route(`${UMAMI_ORIGIN}/**`, route =>
                route.fulfill({
                    status: 200,
                    contentType: "text/javascript",
                    body: "window.umami = { track: async pageview => { window.testUmamiPageview = pageview; } };"
                })
            );
            await use();
        },
        { auto: true }
    ]
});

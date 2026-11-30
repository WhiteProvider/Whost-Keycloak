import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "src")
        }
    },
    test: {
        environment: "jsdom",
        globals: false,
        setupFiles: ["./src/test/setup.ts"],
        include: ["src/**/*.test.{ts,tsx}"],
        css: false,
        testTimeout: 15_000,
        onConsoleLog(log) {
            // Keycloakify recharge la page si le Template est monté deux fois (simulation d'une page
            // rendue côté serveur) et axe-core sonde <canvas> : jsdom n'implémente ni l'un ni l'autre.
            if (log.includes("Not implemented: navigation") || log.includes("HTMLCanvasElement")) {
                return false;
            }
        }
    }
});

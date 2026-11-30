/*
 * Exécuté par Keycloakify avant le rendu React (fichier externe : compatible CSP).
 * Applique la préférence d'apparence pour éviter un flash clair/sombre.
 * Doit rester cohérent avec `src/lib/colorScheme.ts`.
 */
(function () {
    var preference = null;
    try {
        preference = window.localStorage.getItem("wp-identity:color-scheme");
    } catch (error) {
        preference = null;
    }
    if (preference !== "light" && preference !== "dark") {
        preference =
            window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    var root = document.documentElement;
    if (preference === "dark") {
        root.classList.add("dark");
    }
    root.style.colorScheme = preference;
})();

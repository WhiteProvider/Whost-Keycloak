import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { ElementType } from "react";

/**
 * Rend un fragment HTML fourni par Keycloak (messages, erreurs de champ,
 * libellés configurés dans la console) après assainissement par le même
 * filtre que Keycloak côté serveur (`kcSanitize`, liste blanche OWASP).
 *
 * Ne jamais utiliser `dangerouslySetInnerHTML` ailleurs sans ce filtre.
 */
export function SanitizedHtml(props: { html: string; as?: ElementType; className?: string; id?: string }) {
    const { html, as: Tag = "span", className, id } = props;
    return <Tag id={id} className={className} dangerouslySetInnerHTML={{ __html: kcSanitize(html) }} />;
}

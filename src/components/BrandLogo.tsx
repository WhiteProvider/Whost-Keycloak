import type { BrandLogo as BrandLogoConfig, BrandPartnerLogo } from "@/config/brand.types";
import { cn } from "@/lib/cn";

export type BrandLogoProps = {
    name: string;
    subtitle?: string;
    logo?: BrandLogoConfig;
    partner?: BrandPartnerLogo;
    size?: "md" | "lg";
    className?: string;
};

const MARK_HEIGHT = { md: "h-8", lg: "h-10" } as const;

function ThemedImage(props: { light: string; dark?: string; alt: string; className: string }) {
    const { light, dark, alt, className } = props;
    const decorative = alt === "";

    return (
        <>
            <img
                src={light}
                alt={alt}
                aria-hidden={decorative || undefined}
                className={cn("w-auto", className, dark !== undefined && "dark:hidden")}
            />
            {dark !== undefined && (
                <img
                    src={dark}
                    alt={alt}
                    aria-hidden={decorative || undefined}
                    className={cn("hidden w-auto dark:block", className)}
                />
            )}
        </>
    );
}

function Partner(props: { partner: BrandPartnerLogo; alt: string; size: "md" | "lg" }) {
    const { partner, alt, size } = props;

    return (
        <>
            <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border-strong" />
            <ThemedImage light={partner.light} dark={partner.dark} alt={alt} className={MARK_HEIGHT[size]} />
        </>
    );
}

/**
 * Logo de la marque (et éventuellement d'une marque associée), avec variante sombre
 * et repli sur un monogramme. Le nom du produit reste toujours disponible pour les
 * technologies d'assistance.
 */
export function BrandLogo(props: BrandLogoProps) {
    const { name, subtitle, logo, partner, size = "md", className } = props;
    const fullName = subtitle !== undefined ? `${name} ${subtitle}` : name;

    if (logo?.includesWordmark) {
        return (
            <span className={cn("inline-flex items-center gap-2.5", className)}>
                <ThemedImage
                    light={logo.light}
                    dark={logo.dark}
                    alt={fullName}
                    className={MARK_HEIGHT[size]}
                />
                {partner !== undefined && <Partner partner={partner} alt={partner.name} size={size} />}
            </span>
        );
    }

    return (
        <span className={cn("inline-flex items-center gap-2.5", className)}>
            {logo !== undefined ? (
                <ThemedImage light={logo.light} dark={logo.dark} alt="" className={MARK_HEIGHT[size]} />
            ) : (
                <span
                    aria-hidden="true"
                    className={cn(
                        "inline-flex aspect-square items-center justify-center rounded-control bg-primary font-semibold text-primary-foreground",
                        MARK_HEIGHT[size],
                        size === "lg" ? "text-lg" : "text-[0.9375rem]"
                    )}
                >
                    {name.trim().charAt(0).toUpperCase() || "•"}
                </span>
            )}
            {partner !== undefined && <Partner partner={partner} alt="" size={size} />}
            <span className="flex items-baseline gap-1.5 leading-none">
                <span
                    className={cn(
                        "font-semibold leading-tight tracking-tight text-foreground text-balance",
                        size === "lg" ? "text-xl" : "text-[1.0625rem]"
                    )}
                >
                    {name}
                </span>
                {subtitle !== undefined && (
                    <span
                        className={cn(
                            "font-medium text-foreground-subtle",
                            size === "lg" ? "text-base" : "text-sm"
                        )}
                    >
                        {subtitle}
                    </span>
                )}
            </span>
        </span>
    );
}

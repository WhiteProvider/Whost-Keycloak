type ClassValue = string | false | null | undefined;

/** Concatène des classes conditionnelles. */
export function cn(...classes: ClassValue[]): string {
    return classes.filter(Boolean).join(" ");
}

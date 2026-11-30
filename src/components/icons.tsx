import {
    ArrowLeft,
    Check,
    ChevronDown,
    ChevronRight,
    CircleAlert,
    CircleCheck,
    Clock,
    Copy,
    Eye,
    EyeOff,
    FileText,
    Fingerprint,
    Globe,
    Info,
    KeyRound,
    LifeBuoy,
    Link,
    Lock,
    LogOut,
    Mail,
    Monitor,
    Moon,
    ShieldCheck,
    Smartphone,
    Sun,
    TriangleAlert,
    User,
    UserPlus,
    type LucideIcon,
    type LucideProps
} from "lucide-react";

/**
 * Icônes du design system (Lucide). Taille relative au texte (1em) et trait
 * unifié ; décoratives par défaut (`aria-hidden` ajouté par Lucide) : le sens
 * doit toujours être porté par un texte.
 */
function designSystemIcon(Icon: LucideIcon) {
    function DesignSystemIcon(props: LucideProps) {
        return <Icon size="1em" strokeWidth={1.75} focusable="false" {...props} />;
    }
    DesignSystemIcon.displayName = `${Icon.displayName ?? "Lucide"}Icon`;
    return DesignSystemIcon;
}

export const EyeIcon = designSystemIcon(Eye);
export const EyeOffIcon = designSystemIcon(EyeOff);
export const SunIcon = designSystemIcon(Sun);
export const MoonIcon = designSystemIcon(Moon);
export const MonitorIcon = designSystemIcon(Monitor);
export const GlobeIcon = designSystemIcon(Globe);
export const ChevronDownIcon = designSystemIcon(ChevronDown);
export const ChevronRightIcon = designSystemIcon(ChevronRight);
export const ArrowLeftIcon = designSystemIcon(ArrowLeft);
export const CheckIcon = designSystemIcon(Check);
export const CopyIcon = designSystemIcon(Copy);
export const AlertCircleIcon = designSystemIcon(CircleAlert);
export const AlertTriangleIcon = designSystemIcon(TriangleAlert);
export const InfoIcon = designSystemIcon(Info);
export const CheckCircleIcon = designSystemIcon(CircleCheck);
export const ShieldCheckIcon = designSystemIcon(ShieldCheck);
export const LockIcon = designSystemIcon(Lock);
export const KeyIcon = designSystemIcon(KeyRound);
export const FingerprintIcon = designSystemIcon(Fingerprint);
export const SmartphoneIcon = designSystemIcon(Smartphone);
export const MailIcon = designSystemIcon(Mail);
export const ClockIcon = designSystemIcon(Clock);
export const LogOutIcon = designSystemIcon(LogOut);
export const LinkIcon = designSystemIcon(Link);
export const UserIcon = designSystemIcon(User);
export const UserPlusIcon = designSystemIcon(UserPlus);
export const LifeBuoyIcon = designSystemIcon(LifeBuoy);
export const FileTextIcon = designSystemIcon(FileText);

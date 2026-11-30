import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertVariant, Button, Modal, ModalVariant } from "../../shared/@patternfly/react-core";
import { useAlerts, useEnvironment } from "../../shared/keycloak-ui-shared";

const LOGOUT_DELAY_SECONDS = 5;

const copy = {
    fr: {
        countdown: (seconds: number) =>
            `Vous serez déconnecté dans ${seconds} seconde${seconds === 1 ? "" : "s"}.`,
        signingOut: "Déconnexion en cours…",
        error: "La déconnexion a échoué."
    },
    en: {
        countdown: (seconds: number) => `You’ll be signed out in ${seconds} second${seconds === 1 ? "" : "s"}.`,
        signingOut: "Signing out…",
        error: "Sign-out failed."
    }
};

export function LogoutCountdown({ onClose }: { onClose: () => void }) {
    const { t, i18n } = useTranslation();
    const { keycloak } = useEnvironment();
    const { addAlert } = useAlerts();
    const [seconds, setSeconds] = useState(LOGOUT_DELAY_SECONDS);
    const language = i18n.resolvedLanguage ?? i18n.language;
    const messages = /^fr(?:-|$)/i.test(language) ? copy.fr : copy.en;
    const isSigningOut = seconds === 0;

    useEffect(() => {
        const duration = LOGOUT_DELAY_SECONDS * 1000;
        const deadline = performance.now() + duration;
        const interval = window.setInterval(() => {
            const remaining = Math.max(1, Math.ceil((deadline - performance.now()) / 1000));
            setSeconds(remaining);
        }, 1000);
        const timeout = window.setTimeout(() => {
            window.clearInterval(interval);
            setSeconds(0);
            void keycloak.logout().catch(() => {
                addAlert(messages.error, AlertVariant.danger);
                onClose();
            });
        }, duration);
        return () => {
            window.clearInterval(interval);
            window.clearTimeout(timeout);
        };
    }, [addAlert, keycloak, messages.error, onClose]);

    return (
        <Modal
            isOpen
            variant={ModalVariant.small}
            title={t("signOut")}
            aria-describedby="wp-logout-countdown"
            elementToFocus="#wp-cancel-logout"
            showClose={false}
            onClose={isSigningOut ? undefined : onClose}
            actions={[
                <Button
                    key="cancel"
                    id="wp-cancel-logout"
                    variant="secondary"
                    onClick={onClose}
                    isDisabled={isSigningOut}
                >
                    {t("cancel")}
                </Button>
            ]}
        >
            <p id="wp-logout-countdown" role="timer" style={{ fontVariantNumeric: "tabular-nums" }}>
                {isSigningOut ? messages.signingOut : messages.countdown(seconds)}
            </p>
        </Modal>
    );
}

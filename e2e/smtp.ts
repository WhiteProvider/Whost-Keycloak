import { createServer, type Server, type Socket } from "node:net";
import { expect, test } from "@playwright/test";

/** Port du serveur SMTP de test, référencé par `smtpServer` dans e2e/realms. */
const SMTP_PORT = 2525;

export type CapturedMail = { to: string[]; raw: string };

/**
 * Serveur SMTP minimal qui capture les e-mails envoyés par Keycloak
 * (sans TLS ni authentification, uniquement en local).
 */
export function withSmtpSink() {
    const mails: CapturedMail[] = [];
    let server: Server;

    test.beforeAll(async () => {
        server = createServer(socket => handleSession(socket, mails));
        await new Promise<void>(resolve => server.listen(SMTP_PORT, "127.0.0.1", resolve));
    });

    test.afterAll(async () => {
        await new Promise<void>(resolve => server.close(() => resolve()));
    });

    return {
        /** Nombre d'e-mails reçus jusqu'ici pour `recipient`. */
        countTo(recipient: string): number {
            return mails.filter(({ to }) => to.includes(recipient)).length;
        },
        /** Attend le prochain e-mail adressé à `recipient` envoyé après l'appel. */
        async nextMailTo(recipient: string, trigger: () => Promise<void>): Promise<CapturedMail> {
            const alreadyReceived = mails.length;
            await trigger();
            let mail: CapturedMail | undefined;
            await expect
                .poll(
                    () => {
                        mail = mails.slice(alreadyReceived).find(({ to }) => to.includes(recipient));
                        return mail !== undefined;
                    },
                    { timeout: 15_000 }
                )
                .toBe(true);
            return mail!;
        }
    };
}

function handleSession(socket: Socket, mails: CapturedMail[]) {
    let buffer = "";
    let inData = false;
    let recipients: string[] = [];

    socket.write("220 e2e-smtp\r\n");
    socket.on("data", chunk => {
        buffer += chunk.toString("latin1");
        for (;;) {
            if (inData) {
                const end = buffer.indexOf("\r\n.\r\n");
                if (end === -1) {
                    return;
                }
                // Transparence SMTP (RFC 5321 §4.5.2) : un point en début de ligne est doublé à l'envoi.
                mails.push({ to: recipients, raw: buffer.slice(0, end).replace(/(^|\r\n)\./g, "$1") });
                buffer = buffer.slice(end + 5);
                inData = false;
                recipients = [];
                socket.write("250 OK\r\n");
                continue;
            }
            const eol = buffer.indexOf("\r\n");
            if (eol === -1) {
                return;
            }
            const line = buffer.slice(0, eol);
            buffer = buffer.slice(eol + 2);
            const verb = line.slice(0, 4).toUpperCase();
            if (verb === "RCPT") {
                recipients.push(line.replace(/^RCPT TO:\s*/i, "").replace(/[<>]/g, ""));
                socket.write("250 OK\r\n");
            } else if (verb === "DATA") {
                inData = true;
                socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
            } else if (verb === "QUIT") {
                socket.end("221 Bye\r\n");
                return;
            } else {
                socket.write("250 OK\r\n");
            }
        }
    });
}

/** Contenu décodé de la première partie MIME du type donné (`text/html`, `text/plain`). */
export function mimePart(raw: string, contentType: string): string | undefined {
    const boundaries = [...raw.matchAll(/boundary="?([^";\r\n]+)"?/gi)].map(([, boundary]) => boundary);
    const segments = boundaries.reduce<string[]>(
        (parts, boundary) => parts.flatMap(part => part.split(`--${boundary}`)),
        [raw]
    );
    for (const segment of segments) {
        const separator = segment.indexOf("\r\n\r\n");
        if (separator === -1) {
            continue;
        }
        const headers = segment.slice(0, separator);
        if (!new RegExp(`^Content-Type:\\s*${contentType}`, "im").test(headers)) {
            continue;
        }
        const body = segment.slice(separator + 4);
        const encoding = /^Content-Transfer-Encoding:\s*(\S+)/im.exec(headers)?.[1]?.toLowerCase();
        if (encoding === "base64") {
            return Buffer.from(body.replace(/\s/g, ""), "base64").toString("utf8");
        }
        if (encoding === "quoted-printable") {
            const bytes = body
                .replace(/=\r\n/g, "")
                .replace(/=([0-9A-F]{2})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
            return Buffer.from(bytes, "latin1").toString("utf8");
        }
        return Buffer.from(body, "latin1").toString("utf8");
    }
    return undefined;
}

import { redirect } from "@sveltejs/kit";
import { type Handle } from "@sveltejs/kit/hooks";

import { createHash, timingSafeEqual } from "node:crypto";
import { ADMIN_USERNAME, ADMIN_PASSWORD } from "$app/env/private";

function safeEqual(a: string, b: string): boolean {
    const hashA = createHash("sha256").update(a).digest();
    const hashB = createHash("sha256").update(b).digest();

    return timingSafeEqual(hashA, hashB);
}

function authenticate(header: string | null): boolean {
    if (!header || header.length > 4096) return false;

    const match = /^Basic\s+([A-Za-z0-9+/]+={0,2})$/i.exec(header);

    if (!match) return false;

    const decoded = Buffer.from(match[1], "base64").toString("utf8");
    const separator = decoded.indexOf(":");

    if (separator === -1) return false;

    const username = decoded.slice(0, separator);
    const password = decoded.slice(separator + 1);

    const validUsername = safeEqual(username, ADMIN_USERNAME);
    const validPassword = safeEqual(password, ADMIN_PASSWORD);

    return validUsername && validPassword;
}

export const handle: Handle = async ({ event, resolve }) => {
    const { hostname, pathname, search } = event.url;

    const authPath = new URL(event.request.url).pathname;

    // -------- Begin admin auth handler ---------

    const protectedPath =
        authPath === "/admin" ||
        authPath.startsWith("/admin/") ||
        authPath === "/api/admin" ||
        authPath.startsWith("/api/admin/");

    if (!protectedPath) {
        return resolve(event);
    }

    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
        console.error("Admin credentials are not configured");

        return new Response("Admin access unavailable", {
            status: 503,
            headers: {
                "Cache-Control": "no-store"
            }
        });
    }

    if (!authenticate(event.request.headers.get("authorization"))) {
        return new Response("Authentication required", {
            status: 401,
            headers: {
                "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"',
                "Cache-Control": "no-store"
            }
        });
    }

    // -------- End admin auth handler ---------

    if (
        hostname === "peralta.sh" &&
        (pathname === "/gallery" || pathname.startsWith("/gallery/"))
    ) {
        const suffix = pathname.slice("/gallery".length);

        redirect(
            301,
            `https://photos.peralta.sh${suffix || "/"}${search}`,
            { external: true }
        );
    }

    return resolve(event);
};
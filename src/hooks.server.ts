import { redirect } from "@sveltejs/kit";
import { type Handle } from "@sveltejs/kit/hooks";

export const handle: Handle = async ({ event, resolve }) => {
    const { hostname, pathname, search } = event.url;

    if (
        hostname === "peralta.sh" &&
        (pathname === "/gallery" || pathname.startsWith("/gallery/"))
    ) {
        const suffix = pathname.slice("/gallery".length);

        redirect(
            302,
            `https://photos.peralta.sh${suffix || "/"}${search}`,
            { external: true }
        );
    }

    return resolve(event);
};
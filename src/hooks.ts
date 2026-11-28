import type { Reroute } from "@sveltejs/kit/hooks";

export const reroute: Reroute = ({ url }) => {
    if (url.hostname === "photos.peralta.sh" ||
        url.hostname === "photos.localhost") {
        return url.pathname === "/"
            ? "/gallery"
            : `/gallery${url.pathname}`;
    }
};
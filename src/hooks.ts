import type { Reroute } from "@sveltejs/kit/hooks";

export const reroute: Reroute = ({ url }) => {
    if (url.hostname === "photos.peralta.sh") {
        return `/gallery` + url.pathname;
    }

    return url.pathname;
}
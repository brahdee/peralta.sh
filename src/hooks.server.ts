import type { Handle } from '@sveltejs/kit/hooks';

export const hook: Handle = async function handle({ event, resolve }) {
    if (event.url.hostname === "photos.peralta.sh") {
        event.url.pathname = `/gallery${event.url.pathname}`;
    }

    return resolve(event);
}
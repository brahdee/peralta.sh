import type { RequestHandler } from './$types';
import { getCurrentSong } from '#lib/server/spotify.ts';

export const GET: RequestHandler = async () => {
  return Response.json({ song: await getCurrentSong() });
};

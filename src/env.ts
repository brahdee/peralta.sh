import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined): string | undefined => value;

export const variables = defineEnvVars({
  R2_ACCESS_KEY: { schema: optional },
  R2_SECRET_KEY: { schema: optional },
  R2_URL: { schema: optional },
  SPOTIFY_CLIENT_ID: { schema: optional },
  SPOTIFY_CLIENT_SECRET: { schema: optional },
  SPOTIFY_REFRESH_TOKEN: { schema: optional },
});

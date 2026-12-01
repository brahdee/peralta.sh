import { defineEnvVars } from "@sveltejs/kit/env";
import { building } from "$app/env";

const buildDependent = (name: string) => ({
  schema: (value: string | undefined): string => {
    if (building && value === undefined) return "";

    if (!value) {
      throw new Error(`Missing environment variable: ${name}`);
    }

    return value;
  }
});

export const variables = defineEnvVars({
  CDN_ROOT_URL: buildDependent("CDN_ROOT_URL"),
  R2_ACCESS_KEY: buildDependent("R2_ACCESS_KEY"),
  R2_SECRET_KEY: buildDependent("R2_SECRET_KEY"),
  R2_URL: buildDependent("R2_URL"),
  R2_BUCKET_NAME: buildDependent("R2_BUCKET_NAME"),
  SPOTIFY_CLIENT_ID: buildDependent("SPOTIFY_CLIENT_ID"),
  SPOTIFY_CLIENT_SECRET: buildDependent("SPOTIFY_CLIENT_SECRET"),
  SPOTIFY_REFRESH_TOKEN: buildDependent("SPOTIFY_REFRESH_TOKEN"),
  META_DB_URL: buildDependent("META_DB_URL"),
  ADMIN_USERNAME: buildDependent("ADMIN_USERNAME"),
  ADMIN_PASSWORD: buildDependent("ADMIN_PASSWORD"),
});
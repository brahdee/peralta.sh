import { getPhotoObjects } from "#lib/server/storage.ts";
import type { PageServerLoad } from "./$types";
import { db } from "#lib/server/db.ts";

import { CDN_ROOT_URL } from "$app/env/private";

export const load: PageServerLoad = async () => {
  const [photos, result] = await Promise.all([
    getPhotoObjects(),
    db.query<{
      object_key: string;
      title: string;
      location: string;
      year: number;
      kind: string;
      note: string | null;
    }>(`
      SELECT object_key, title, location, year, kind, note
      FROM photos
    `)
  ]);

  const getPhotoUrl = (objectKey: string) =>
    new URL(
      objectKey
        .split("/")
        .map(encodeURIComponent)
        .join("/"),
      `${CDN_ROOT_URL}/`
    ).toString();

  const photoInfo = Object.fromEntries(
    result.rows.map((record) => [
      getPhotoUrl(record.object_key),
      {
        title: record.title,
        note: record.note ?? "",
        kind: record.kind,
        location: record.location
      }
    ])
  );

  const featuredRecord = result.rows[
    Math.floor(Math.random() * result.rows.length)
  ];

  const featured = featuredRecord
    ? {
      photo: getPhotoUrl(featuredRecord.object_key),
      year: featuredRecord.year,
      title: featuredRecord.title,
      location: featuredRecord.location,
      kind: featuredRecord.kind
    }
    : undefined;

  return {
    photos,
    featured,
    photoInfo
  };
};

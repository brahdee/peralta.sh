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
      created_at: Date | string;
    }>(`
            SELECT object_key, title, location, year, kind, note, created_at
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

  const photoTimestamps = new Map(
    result.rows.map((record) => [
      getPhotoUrl(record.object_key),
      new Date(record.created_at).getTime()
    ])
  );

  const orderedPhotos = photos.map((year) => ({
    ...year,
    allPhotos: [
      ...year.albums.digital,
      ...year.albums.film
    ].sort(
      (a, b) =>
        (photoTimestamps.get(b) ?? 0) -
        (photoTimestamps.get(a) ?? 0)
    )
  }));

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
    photos: orderedPhotos,
    featured,
    photoInfo
  };
};
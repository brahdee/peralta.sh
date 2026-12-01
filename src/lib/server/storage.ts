import { ListObjectsV2Command } from "@aws-sdk/client-s3";

import { CDN_ROOT_URL, R2_BUCKET_NAME } from "$app/env/private";
import { getS3Client } from "./bucket";

export type Year = {
  readonly year: number;
  readonly albums: Albums;
};

type Albums = {
  readonly digital: string[];
  readonly film: string[];
};

async function getFiles(prefix: string): Promise<string[]> {
  const files: string[] = [];
  let continuationToken: string | undefined;

  do {
    const response = await getS3Client().send(
      new ListObjectsV2Command({
        Bucket: R2_BUCKET_NAME,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );

    for (const file of response.Contents ?? []) {
      if (file.Key && !file.Key.endsWith("/")) {
        files.push(
          `${CDN_ROOT_URL.replace(/\/+$/, "")}/${file.Key}`
        );
      }
    }

    continuationToken = response.IsTruncated
      ? response.NextContinuationToken
      : undefined;

  } while (continuationToken);

  return files;
}

async function getPhotos(): Promise<Year[]> {
  const years: Year[] = [];
  const prefixes: string[] = [];

  let continuationToken: string | undefined;

  do {
    const response = await getS3Client().send(
      new ListObjectsV2Command({
        Bucket: R2_BUCKET_NAME,
        Delimiter: "/",
        ContinuationToken: continuationToken,
      })
    );

    for (const folder of response.CommonPrefixes ?? []) {
      if (folder.Prefix) {
        prefixes.push(folder.Prefix);
      }
    }

    continuationToken = response.IsTruncated
      ? response.NextContinuationToken
      : undefined;

  } while (continuationToken);

  for (const prefix of prefixes) {
    const match = prefix.match(/^(\d{4})\/$/);

    if (!match) continue;

    const year = Number(match[1]);

    const [digital, film] = await Promise.all([
      getFiles(`${prefix}digital/`),
      getFiles(`${prefix}film/`),
    ]);

    years.push({
      year,
      albums: {
        digital,
        film,
      },
    });
  }

  return years.sort((a, b) => b.year - a.year);
}

export function getPhotoObjects(): Promise<Year[]> {
  return getPhotos();
}
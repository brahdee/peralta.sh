import {
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';
import { R2_ACCESS_KEY, R2_SECRET_KEY, R2_URL } from '$app/env/private';

const CDN_URL = process.env.CDN_ROOT_URL?.trim() || "https://cdn.peralta.sh";
const BUCKET = process.env.R2_BUCKET_NAME?.trim() || "easternmind-storage";

export type Year = {
  readonly year: number;
  readonly albums: Albums;
};

type Albums = {
  readonly digital: string[];
  readonly film: string[];
};

let s3: S3Client | undefined;
let photoObjects: Promise<Year[]> | undefined;

function getS3Client(): S3Client {
  if (s3) return s3;

  const accessKeyId = R2_ACCESS_KEY;
  const secretAccessKey = R2_SECRET_KEY;
  const endpoint = R2_URL;

  if (!accessKeyId || !secretAccessKey || !endpoint) {
    throw new Error('R2_ACCESS_KEY, R2_SECRET_KEY, and R2_URL must be set.');
  }

  s3 = new S3Client({
    region: 'auto',
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return s3;
}

async function getFiles(prefix: string): Promise<string[]> {
  const files: string[] = [];

  const response = await getS3Client().send(
    new ListObjectsV2Command({
      Bucket: BUCKET,
      Prefix: prefix,
    }),
  );

  response.Contents?.forEach((file) => {
    if (file.Key && !file.Key.endsWith('/')) {
      files.push(`${CDN_URL}/${file.Key}`);
    }
  });

  return files;
}

async function getPhotos(): Promise<Year[]> {
  const years: Year[] = [];

  const thumbnailStorage = await getS3Client().send(
    new ListObjectsV2Command({
      Bucket: BUCKET,
      Delimiter: '/',
    }),
  );

  for (const folder of thumbnailStorage.CommonPrefixes ?? []) {
    const prefix = folder.Prefix;

    if (!prefix) continue;

    const match = prefix.match(/^(\d+)\/$/);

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

  return years.sort((a, b) => a.year - b.year);
}

export function getPhotoObjects(): Promise<Year[]> {
  photoObjects ??= getPhotos();
  return photoObjects;
}

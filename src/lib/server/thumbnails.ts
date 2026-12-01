import { PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

import { R2_BUCKET_NAME } from "$app/env/private";
import { getS3Client } from "#lib/server/bucket.ts";

export async function generateThumbnail(
    buffer: Buffer,
    objectKey: string
): Promise<string> {
    const thumbnail = await sharp(buffer)
        .rotate()
        .resize({
            width: 1200,
            height: 1200,
            fit: "inside",
            withoutEnlargement: true,
        })
        .webp({
            quality: 80,
            effort: 4,
        })
        .toBuffer();

    const thumbnailKey = `thumbnails/${objectKey.replace(/\.[^.]+$/, ".webp")}`;

    await getS3Client().send(
        new PutObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: thumbnailKey,
            Body: thumbnail,
            ContentType: "image/webp",
            CacheControl: "public, max-age=31536000, immutable",
        })
    );

    return thumbnailKey;
}
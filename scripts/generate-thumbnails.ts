
import {
    S3Client,
    ListObjectsV2Command,
    GetObjectCommand,
    PutObjectCommand,
} from "@aws-sdk/client-s3";

import sharp from "sharp";

function getEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Missing environment variable: ${name}`);
    }

    return value;
}

const BUCKET = process.env.R2_ORIG_BUCKET_NAME;

const s3 = new S3Client({
    region: "auto",
    endpoint: getEnv("R2_ORIG_URL"),
    credentials: {
        accessKeyId: getEnv("R2_ORIG_ACCESS_KEY"),
        secretAccessKey: getEnv("R2_ORIG_SECRET_KEY"),
    },
});

const imageExtensions = /\.(jpe?g|png|webp)$/i;

async function generateThumbnails(): Promise<void> {
    let continuationToken: string | undefined;

    do {
        const response = await s3.send(
            new ListObjectsV2Command({
                Bucket: BUCKET,
                ContinuationToken: continuationToken,
            }),
        );

        for (const item of response.Contents ?? []) {
            const key = item.Key;

            if (!key || key.startsWith("thumbnails/")) continue;
            if (!imageExtensions.test(key)) continue;

            console.log(`Processing ${key}`);

            const original = await s3.send(
                new GetObjectCommand({
                    Bucket: BUCKET,
                    Key: key,
                }),
            );

            if (!original.Body) continue;

            const buffer = Buffer.from(
                await original.Body.transformToByteArray(),
            );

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

            const thumbnailKey = `thumbnails/${key.replace(/\.[^.]+$/, ".webp")}`;

            await s3.send(
                new PutObjectCommand({
                    Bucket: BUCKET,
                    Key: thumbnailKey,
                    Body: thumbnail,
                    ContentType: "image/webp",
                    CacheControl: "public, max-age=31536000, immutable",
                }),
            );

            console.log(`Created ${thumbnailKey}`);
        }

        continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    console.log("Thumbnail generation complete.");
}

generateThumbnails().catch((error: unknown) => {
    console.error("Thumbnail generation failed:", error);
    process.exitCode = 1;
});

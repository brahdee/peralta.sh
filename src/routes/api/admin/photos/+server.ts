import {
    DeleteObjectCommand,
    ListObjectsV2Command,
    PutObjectCommand
} from "@aws-sdk/client-s3";

import { error, type RequestHandler } from "@sveltejs/kit";
import { db } from "#lib/server/db.ts";

import { R2_BUCKET_NAME } from "$app/env/private";
import { getS3Client } from "#lib/server/bucket.ts";
import { generateThumbnail } from "#lib/server/thumbnails.ts";

type PhotoKind = "digital" | "film";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

function identifyImage(buffer: Buffer) {
    if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return { extension: "jpg", contentType: "image/jpeg" };
    }

    if (
        buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        )
    ) {
        return { extension: "png", contentType: "image/png" };
    }

    if (
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return { extension: "webp", contentType: "image/webp" };
    }

    return null;
}

async function getNextNumber(
    year: number,
    kind: PhotoKind
): Promise<number> {
    const existing = await db.query(
        `SELECT last_number
         FROM photo_sequences
         WHERE year = $1 AND kind = $2`,
        [year, kind]
    );

    if (existing.rowCount === 0) {
        const prefix = `${year}/${kind}/`;

        let highest = 0;
        let continuationToken: string | undefined;

        do {
            const result = await getS3Client().send(
                new ListObjectsV2Command({
                    Bucket: R2_BUCKET_NAME,
                    Prefix: prefix,
                    ContinuationToken: continuationToken
                })
            );

            for (const object of result.Contents ?? []) {
                const filename = object.Key?.slice(prefix.length);

                if (!filename || filename.includes("/")) continue;

                const match = /^(\d+)\.(?:jpe?g|png|webp)$/i.exec(filename);

                if (match) {
                    highest = Math.max(highest, Number(match[1]));
                }
            }

            continuationToken = result.IsTruncated
                ? result.NextContinuationToken
                : undefined;

        } while (continuationToken);

        await db.query(
            `INSERT INTO photo_sequences (year, kind, last_number)
             VALUES ($1, $2, $3)
             ON CONFLICT (year, kind) DO NOTHING`,
            [year, kind, highest]
        );
    }

    const result = await db.query(
        `UPDATE photo_sequences
         SET last_number = last_number + 1
         WHERE year = $1 AND kind = $2
         RETURNING last_number`,
        [year, kind]
    );

    if (result.rowCount !== 1) {
        throw new Error("Unable to allocate photo filename");
    }

    return result.rows[0].last_number;
}

export const POST: RequestHandler = async (event) => {
    let form: FormData;

    try {
        form = await event.request.formData();
    } catch {
        throw error(400, "Invalid upload form");
    }

    const file = form.get("file");
    const title = form.get("title");
    const location = form.get("location");
    const yearValue = form.get("year");
    const kind = form.get("kind");
    const noteValue = form.get("note");

    if (typeof file === "string" || !file) {
        throw error(400, "A photograph is required");
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
        throw error(400, "Image must be between 1 byte and 25 MB");
    }

    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 120
    ) {
        throw error(400, "Invalid title");
    }

    if (
        typeof location !== "string" ||
        !location.trim() ||
        location.trim().length > 200
    ) {
        throw error(400, "Invalid location");
    }

    if (
        typeof yearValue !== "string" ||
        !/^\d{4}$/.test(yearValue)
    ) {
        throw error(400, "Invalid year");
    }

    const year = Number(yearValue);

    if (year < 1800 || year > new Date().getFullYear()) {
        throw error(400, "Year is out of range");
    }

    if (kind !== "digital" && kind !== "film") {
        throw error(400, "Invalid photograph kind");
    }

    if (noteValue !== null && typeof noteValue !== "string") {
        throw error(400, "Invalid note");
    }

    const note = typeof noteValue === "string" && noteValue.trim()
        ? noteValue.trim()
        : null;

    if (note && note.length > 1000) {
        throw error(400, "Note must be 1000 characters or fewer");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const image = identifyImage(buffer);

    if (!image) {
        throw error(400, "Unsupported image format");
    }

    let objectKey: string | undefined;
    let uploaded = false;

    try {
        const number = await getNextNumber(year, kind);

        const filename = `${String(number).padStart(4, "0")}.${image.extension}`;

        objectKey = `${year}/${kind}/${filename}`;

        await getS3Client().send(
            new PutObjectCommand({
                Bucket: R2_BUCKET_NAME,
                Key: objectKey,
                Body: buffer,
                ContentLength: buffer.length,
                ContentType: image.contentType,
                CacheControl: "public, max-age=31536000, immutable"
            })
        );

        uploaded = true;

        const result = await db.query(
            `INSERT INTO photos (
                object_key,
                title,
                location,
                year,
                kind,
                note
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id`,
            [
                objectKey,
                title.trim(),
                location.trim(),
                year,
                kind,
                note
            ]
        );

        let thumbnailKey: string | null = null;

        try {
            thumbnailKey = await generateThumbnail(buffer, objectKey);
        } catch (thumbnailError) {
            console.error("Thumbnail generation failed:", thumbnailError);
        }

        return Response.json(
            {
                id: result.rows[0].id,
                objectKey,
                thumbnailKey,
                title: title.trim(),
                location: location.trim(),
                year,
                kind,
                note
            },
            { status: 201 }
        );

    } catch (cause) {
        if (uploaded && objectKey) {
            try {
                await getS3Client().send(
                    new DeleteObjectCommand({
                        Bucket: R2_BUCKET_NAME,
                        Key: objectKey
                    })
                );
            } catch (cleanupError) {
                console.error("Failed to clean up uploaded image", cleanupError);
            }
        }

        console.error("Photo upload failed", cause);

        throw error(500, "Photo upload failed. A filename number may have been skipped.");
    }
};

export const GET: RequestHandler = async () => {
    const result = await db.query(
        `SELECT
            id::text AS id,
            object_key,
            title,
            location,
            year,
            kind,
            note
         FROM photos
         ORDER BY year DESC, object_key DESC`
    );

    return Response.json(result.rows);
};

export const DELETE: RequestHandler = async ({ request }) => {
    const { id } = await request.json();

    if (typeof id !== "string" || !/^\d+$/.test(id)) {
        throw error(400, "Invalid photo ID");
    }

    const result = await db.query(
        `SELECT object_key FROM photos WHERE id = $1`,
        [id]
    );

    if (!result.rows.length) {
        throw error(404, "Photo not found");
    }

    const objectKey = result.rows[0].object_key;
    const thumbnailKey = `thumbnails/${objectKey.replace(/\.[^.]+$/, ".webp")}`;

    try {
        for (const key of [objectKey, thumbnailKey]) {
            await getS3Client().send(
                new DeleteObjectCommand({
                    Bucket: R2_BUCKET_NAME,
                    Key: key
                })
            );
        }
    } catch (cause) {
        console.error("Failed to delete photo from bucket", cause);
        throw error(500, "Failed to delete photo from storage");
    }

    await db.query(
        `DELETE FROM photos WHERE id = $1`,
        [id]
    );

    return Response.json({ success: true });
};
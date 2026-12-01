import {
    S3Client
} from '@aws-sdk/client-s3';

import { R2_ACCESS_KEY, R2_SECRET_KEY, R2_URL } from '$app/env/private';

let s3: S3Client | undefined;

export function getS3Client(): S3Client {
    if (s3) return s3;

    const accessKeyId = R2_ACCESS_KEY;
    const secretAccessKey = R2_SECRET_KEY;
    const endpoint = R2_URL;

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
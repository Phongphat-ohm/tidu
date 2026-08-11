import {
    ListObjectsV2Command,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { env } from "../../config/env.js";

type UploadImageToS3Input = {
    fileName: string;
    mimeType: string;
    body: Buffer;
};

export type UploadedFile = {
    key: string;
    name: string;
    url: string;
};

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
    if (s3Client) {
        return s3Client;
    }

    s3Client = new S3Client({
        endpoint: env.storage.endpoint(),
        region: env.storage.region(),
        forcePathStyle: true,
        credentials: {
            accessKeyId: env.storage.accessKeyId(),
            secretAccessKey: env.storage.secretAccessKey(),
        },
    });

    return s3Client;
}

export async function uploadImageToS3({
    fileName,
    mimeType,
    body,
}: UploadImageToS3Input): Promise<UploadedFile> {
    const client = getS3Client();
    const key = `photos/${fileName}`;

    await client.send(
        new PutObjectCommand({
            Bucket: env.storage.bucketName(),
            Key: key,
            Body: body,
            ContentType: mimeType,
        }),
    );

    return {
        key,
        name: fileName,
        url: buildObjectUrl(key),
    };
}

export async function countS3Images(): Promise<number> {
    const client = getS3Client();
    let continuationToken: string | undefined;
    let count = 0;

    do {
        const response = await client.send(
            new ListObjectsV2Command({
                Bucket: env.storage.bucketName(),
                ContinuationToken: continuationToken,
                MaxKeys: 1000,
            }),
        );

        count += response.Contents?.length || 0;
        continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    return count;
}

function buildObjectUrl(key: string): string {
    const publicUrl = env.storage.publicUrl();

    return `${publicUrl.replace(/\/$/, "")}/${key}`;
}

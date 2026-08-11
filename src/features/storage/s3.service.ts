import {
    ListObjectsV2Command,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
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
        requestChecksumCalculation: "WHEN_REQUIRED",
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
    const uploadDriver = env.storage.uploadDriver();
    const key = `photos/${fileName}`;

    console.log("Uploading image:", {
        uploadDriver,
        fileName,
        contentLength: body.length,
        contentType: mimeType,
    });

    if (uploadDriver === "local") {
        await uploadImageToLocalStorage({
            fileName,
            mimeType,
            body,
        });

        return {
            key,
            name: fileName,
            url: buildLocalObjectUrl(fileName),
        };
    }

    const bucketName = env.storage.bucketName();

    if (uploadDriver === "seaweed-filer") {
        await uploadImageToSeaweedFiler({
            bucketName,
            key,
            mimeType,
            body,
        });

        return {
            key,
            name: fileName,
            url: buildObjectUrl(key),
        };
    }

    const client = getS3Client();

    try {
        await client.send(
            new PutObjectCommand({
                Bucket: bucketName,
                Key: key,
                Body: body,
                ContentLength: body.length,
                ContentType: mimeType,
            }),
        );
    } catch (err) {
        console.error("Failed to upload image to S3:", {
            endpoint: env.storage.endpoint(),
            bucketName,
            key,
            contentLength: body.length,
            contentType: mimeType,
            error: serializeS3Error(err),
        });

        throw err;
    }

    return {
        key,
        name: fileName,
        url: buildObjectUrl(key),
    };
}

export async function countS3Images(): Promise<number> {
    if (env.storage.uploadDriver() === "local") {
        return countLocalImages();
    }

    if (env.storage.uploadDriver() === "seaweed-filer") {
        return countSeaweedFilerImages();
    }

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

async function uploadImageToLocalStorage({
    fileName,
    mimeType,
    body,
}: {
    fileName: string;
    mimeType: string;
    body: Buffer;
}) {
    const uploadDir = env.storage.localUploadDir();
    const filePath = path.join(uploadDir, fileName);

    await mkdir(uploadDir, { recursive: true });
    await writeFile(filePath, body);

    console.log("Uploaded image to local storage:", {
        filePath,
        contentLength: body.length,
        contentType: mimeType,
        url: buildLocalObjectUrl(fileName),
    });
}

async function countLocalImages(): Promise<number> {
    try {
        const uploadDir = env.storage.localUploadDir();
        const entries = await readdir(uploadDir, { withFileTypes: true });

        return entries.filter((entry) => entry.isFile()).length;
    } catch (err) {
        if (err instanceof Error && "code" in err && err.code === "ENOENT") {
            return 0;
        }

        throw err;
    }
}

function buildLocalObjectUrl(fileName: string): string {
    const localPublicUrl = env.storage.localPublicUrl();

    if (localPublicUrl) {
        return `${localPublicUrl.replace(/\/$/, "")}/${encodeURIComponent(fileName)}`;
    }

    const serverUrl = process.env.SERVER_URL;

    if (!serverUrl) {
        throw new Error("SERVER_URL or LOCAL_PUBLIC_URL is required for local uploads");
    }

    return `${serverUrl.replace(/\/$/, "")}/uploads/photos/${encodeURIComponent(fileName)}`;
}

async function uploadImageToSeaweedFiler({
    bucketName,
    key,
    mimeType,
    body,
}: {
    bucketName: string;
    key: string;
    mimeType: string;
    body: Buffer;
}) {
    const objectUrl = buildSeaweedFilerObjectUrl(bucketName, key);
    const response = await fetch(objectUrl, {
        method: "PUT",
        headers: {
            "Content-Length": String(body.length),
            "Content-Type": mimeType,
        },
        body,
    });

    if (!response.ok) {
        const responseText = await response.text().catch(() => "");

        console.error("Failed to upload image to SeaweedFS filer:", {
            url: objectUrl,
            bucketName,
            key,
            contentLength: body.length,
            contentType: mimeType,
            status: response.status,
            statusText: response.statusText,
            responseText: responseText.slice(0, 500),
        });

        throw new Error(
            `SeaweedFS filer upload failed: ${response.status} ${response.statusText}`,
        );
    }
}

async function countSeaweedFilerImages(): Promise<number> {
    const bucketName = env.storage.bucketName();
    const photosUrl = buildSeaweedFilerObjectUrl(bucketName, "photos/");
    const response = await fetch(`${photosUrl}?limit=100000`);

    if (response.status === 404) {
        return 0;
    }

    if (!response.ok) {
        throw new Error(
            `SeaweedFS filer list failed: ${response.status} ${response.statusText}`,
        );
    }

    const data = (await response.json()) as {
        Entries?: Array<{ Mode?: number; Name?: string }>;
    };

    return (data.Entries || []).filter((entry) => entry.Name).length;
}

function buildSeaweedFilerObjectUrl(bucketName: string, key: string): string {
    const filerUrl = env.storage.filerUrl();

    if (filerUrl) {
        return `${filerUrl.replace(/\/$/, "")}/buckets/${encodeURIComponent(bucketName)}/${encodeObjectKey(key)}`;
    }

    return buildObjectUrl(key);
}

function encodeObjectKey(key: string): string {
    return key
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");
}

function serializeS3Error(err: unknown) {
    if (!(err instanceof Error)) {
        return err;
    }

    const s3Error = err as Error & {
        Code?: string;
        BucketName?: string;
        Key?: string;
        Resource?: string;
        RequestId?: string;
        $fault?: string;
        $metadata?: Record<string, unknown>;
    };

    return {
        name: s3Error.name,
        message: s3Error.message,
        code: s3Error.Code,
        fault: s3Error.$fault,
        statusCode: s3Error.$metadata?.httpStatusCode,
        attempts: s3Error.$metadata?.attempts,
        requestId: s3Error.$metadata?.requestId ?? s3Error.RequestId,
        bucketName: s3Error.BucketName,
        key: s3Error.Key,
        resource: s3Error.Resource,
    };
}

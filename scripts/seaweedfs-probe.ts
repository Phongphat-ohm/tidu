import "dotenv/config";
import {
    CreateBucketCommand,
    HeadBucketCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { countS3Images, uploadImageToS3 } from "../src/features/storage/s3.service.js";

const bucketName = process.env.S3_BUCKET_NAME || "tidu";

const client = new S3Client({
    endpoint: process.env.S3_ENDPOINT || "http://localhost:8333",
    region: process.env.S3_REGION || "us-east-1",
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || "tidu",
        secretAccessKey:
            process.env.S3_SECRET_ACCESS_KEY || "tidu-secret-change-me",
    },
});

async function ensureBucket() {
    try {
        await client.send(new HeadBucketCommand({ Bucket: bucketName }));
        return "exists";
    } catch {
        await client.send(new CreateBucketCommand({ Bucket: bucketName }));
        return "created";
    }
}

const bucketStatus = await ensureBucket();
const uploadedFile = await uploadImageToS3({
    fileName: `probe-${Date.now()}.txt`,
    mimeType: "text/plain",
    body: Buffer.from("ok"),
});
const imageCount = await countS3Images();

console.log(
    JSON.stringify(
        {
            ok: true,
            bucketName,
            bucketStatus,
            uploadDriver: process.env.STORAGE_UPLOAD_DRIVER || "s3",
            uploadedKey: uploadedFile.key,
            objectCount: imageCount,
            publicUrl: uploadedFile.url,
        },
        null,
        2,
    ),
);

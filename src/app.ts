import express from "express";
import { countS3Images } from "./features/storage/s3.service.js";
import { LineApiRouter } from "./features/line/line.routes.js";

export const app = express();

app.use(express.static("public"));

app.get("/", (_req, res) => {
    res.json({ ok: true });
});

app.get("/dashboard/stats", async (_req, res) => {
    let imageCount: number | null = null;
    let imageCountError: string | null = null;

    try {
        imageCount = await countS3Images();
    } catch (err) {
        imageCountError = err instanceof Error ? err.message : "Unknown error";
    }

    res.json({
        ok: true,
        imageCount,
        imageCountError,
        generatedAt: new Date().toISOString(),
        timezone: "Asia/Bangkok",
        endpoints: {
            lineWebhook: "/line/webhook",
            photoReminder: "/line/push/photo-reminder",
        },
        configured: {
            line: Boolean(process.env.CHANNEL_ACCESS_TOKEN),
            storage: Boolean(
                process.env.S3_ENDPOINT &&
                    process.env.S3_ACCESS_KEY_ID &&
                    process.env.S3_SECRET_ACCESS_KEY &&
                    process.env.S3_BUCKET_NAME &&
                    process.env.S3_PUBLIC_URL,
            ),
            serverUrl: Boolean(process.env.SERVER_URL),
        },
    });
});

app.use("/line", LineApiRouter);

export default app;

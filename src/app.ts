import express from "express";
import { countDriveImages } from "./features/google/googleDrive.service.js";
import { GoogleApiRouter } from "./features/google/google.routes.js";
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
        imageCount = await countDriveImages();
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
            googleAuth: "/google/auth",
            photoReminder: "/line/push/photo-reminder",
        },
        configured: {
            line: Boolean(process.env.CHANNEL_ACCESS_TOKEN),
            google: Boolean(process.env.GOOGLE_REFRESH_TOKEN),
            driveFolder: Boolean(process.env.GOOGLE_DRIVE_FOLDER_ID),
            serverUrl: Boolean(process.env.SERVER_URL),
        },
    });
});

app.use("/line", LineApiRouter);
app.use("/google", GoogleApiRouter);

export default app;

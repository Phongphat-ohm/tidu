import * as line from "@line/bot-sdk";
import express from "express";
import type { Request, Response } from "express";
import { env } from "../../config/env.ts";
import { buildPhotoReminderFlex } from "./line.flex.ts";
import { handleLineEvent } from "./line.handlers.ts";
import { lineClient, lineMiddlewareConfig } from "./line.client.ts";

const router = express.Router();

type LineWebhookRequestBody = {
    events: line.webhook.Event[];
};

router.post(
    "/webhook",
    line.middleware(lineMiddlewareConfig),
    (
        req: Request<Record<string, never>, unknown, LineWebhookRequestBody>,
        res: Response,
    ) => {
        Promise.all(req.body.events.map(handleLineEvent))
            .then((result) => res.json(result))
            .catch((err) => {
                console.error(err);
                res.status(500).end();
            });
    },
);

router.post("/push/photo-reminder", async (_req, res) => {
    try {
        const result = await lineClient.pushMessage({
            to: env.line.pushToId(),
            messages: [buildPhotoReminderFlex()],
        });

        res.json({
            ok: true,
            result,
        });
    } catch (err) {
        console.error("Failed to push photo reminder:", err);
        res.status(500).json({
            ok: false,
            error: err instanceof Error ? err.message : "Unknown error",
        });
    }
});

export const LineApiRouter = router;

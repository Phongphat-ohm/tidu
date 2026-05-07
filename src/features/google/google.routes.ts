import express from "express";
import {
    createGoogleOAuthClient,
    getGoogleAuthUrl,
} from "./googleDrive.service.js";

const router = express.Router();

router.get("/auth", (_req, res) => {
    res.redirect(getGoogleAuthUrl());
});

router.get("/callback", async (req, res) => {
    const code = req.query.code;

    if (typeof code !== "string") {
        res.status(400).json({ error: "Missing Google OAuth code" });
        return;
    }

    try {
        const oauth2Client = createGoogleOAuthClient();
        const { tokens } = await oauth2Client.getToken(code);

        if (!tokens.refresh_token) {
            res.status(400).json({
                error: "Google did not return a refresh token. Open /google/auth again and approve consent.",
            });
            return;
        }

        res.type("text/plain").send(
            [
                "Google OAuth connected.",
                "",
                "Add this value to your .env, then restart the server:",
                "",
                `GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`,
            ].join("\n"),
        );
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to exchange Google OAuth code" });
    }
});

export const GoogleApiRouter = router;

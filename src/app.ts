import express from "express";
import { GoogleApiRouter } from "./features/google/google.routes.js";
import { LineApiRouter } from "./features/line/line.routes.js";

export const app = express();

app.use(express.static("public"));

app.get("/", (_req, res) => {
    res.json({ ok: true });
});

app.use("/line", LineApiRouter);
app.use("/google", GoogleApiRouter);

export default app;

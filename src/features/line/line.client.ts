import * as line from "@line/bot-sdk";
import { env } from "../../config/env.ts";

export const lineMiddlewareConfig: line.MiddlewareConfig = {
    channelSecret: env.line.channelSecret,
};

export const lineClient = line.LineBotClient.fromChannelAccessToken({
    channelAccessToken: env.line.channelAccessToken,
});

import type * as line from "@line/bot-sdk";
import { lineClient } from "./line.client.ts";

export type LineUserProfile = {
    displayName: string;
    userId: string;
    pictureUrl?: string;
    statusMessage?: string;
    language?: string;
    sourceType: string;
};

export async function getLineUserProfile(
    source: line.webhook.Source | undefined,
): Promise<LineUserProfile> {
    if (!source || !("userId" in source) || !source.userId) {
        return fallbackProfile(source);
    }

    try {
        if (source.type === "group") {
            const profile = await lineClient.getGroupMemberProfile(
                source.groupId,
                source.userId,
            );

            return {
                ...profile,
                sourceType: source.type,
            };
        }

        if (source.type === "room") {
            const profile = await lineClient.getRoomMemberProfile(
                source.roomId,
                source.userId,
            );

            return {
                ...profile,
                sourceType: source.type,
            };
        }

        const profile = await lineClient.getProfile(source.userId);

        return {
            ...profile,
            sourceType: source.type,
        };
    } catch (err) {
        console.error("Failed to fetch LINE user profile:", err);
        return fallbackProfile(source);
    }
}

function fallbackProfile(source: line.webhook.Source | undefined) {
    return {
        displayName: "Unknown user",
        userId: source && "userId" in source && source.userId
            ? source.userId
            : "unknown",
        sourceType: source?.type || "unknown",
    };
}

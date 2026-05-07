import * as line from "@line/bot-sdk";
import {
    countDriveImages,
    uploadImageToDrive,
} from "../google/googleDrive.service.ts";
import {
    addImagePlaceholder,
    bufferToStream,
} from "./imageWatermark.service.ts";
import {
    buildCommandHelpFlex,
    buildGroupWelcomeFlex,
    buildImageCountFlex,
    buildImageUploadedFlex,
    buildLineErrorFlex,
} from "./line.flex.ts";
import { lineClient } from "./line.client.ts";
import { getLineUserProfile } from "./line.profiles.ts";

const COMMAND_PREFIX = "กุ๊กกุ๊ก";
const COMMAND_COUNT_IMAGES = `${COMMAND_PREFIX}มีกี่รูป`;
const COMMAND_HELP = `${COMMAND_PREFIX}ช่วย`;
const COMMAND_HELP_LONG = `${COMMAND_PREFIX}ช่วยด้วย`;
const COMMAND_HOW_TO = `${COMMAND_PREFIX}ดูวิธีส่งรูป`;

export async function handleLineEvent(event: line.webhook.Event) {
    if (event.type === "join") {
        return handleJoinEvent(event);
    }

    if (event.type !== "message" || !event.replyToken) {
        return Promise.resolve(null);
    }

    try {
        if (event.message.type === "text") {
            return handleTextMessage(event);
        }

        if (event.message.type === "image") {
            return handleImageMessage(event);
        }

        return Promise.resolve(null);
    } catch (err) {
        console.error("Failed to handle LINE event:", err);

        return lineClient.replyMessage({
            replyToken: event.replyToken,
            messages: [buildLineErrorFlex(err)],
        });
    }
}

async function handleTextMessage(event: line.webhook.MessageEvent) {
    if (event.message.type !== "text" || !event.replyToken) {
        return Promise.resolve(null);
    }

    const message = event.message.text.trim();

    if (
        message === COMMAND_HELP ||
        message === COMMAND_HELP_LONG
    ) {
        return lineClient.replyMessage({
            replyToken: event.replyToken,
            messages: [buildCommandHelpFlex()],
        });
    }

    if (message === COMMAND_COUNT_IMAGES) {
        const imageCount = await countDriveImages();

        return lineClient.replyMessage({
            replyToken: event.replyToken,
            messages: [buildImageCountFlex(imageCount)],
        });
    }

    if (message === COMMAND_HOW_TO) {
        const serverUrl = process.env.SERVER_URL;

        if (!serverUrl) {
            return lineClient.replyMessage({
                replyToken: event.replyToken,
                messages: [
                    {
                        type: "text",
                        text: "SERVER_URL is required to show the how-to image.",
                    },
                ],
            });
        }

        return lineClient.replyMessage({
            replyToken: event.replyToken,
            messages: [
                {
                    type: "image",
                    originalContentUrl: `${serverUrl}/images/howto.png`,
                    previewImageUrl: `${serverUrl}/images/howto-preview.webp`,
                },
            ],
        });
    }

    return Promise.resolve(null);
}

async function handleImageMessage(event: line.webhook.MessageEvent) {
    if (event.message.type !== "image" || !event.replyToken) {
        return Promise.resolve(null);
    }

    const userProfile = await getLineUserProfile(event.source);

    console.log("User sent an image:", {
        messageId: event.message.id,
        sourceType: event.source?.type,
        userId: userProfile.userId,
        displayName: userProfile.displayName,
        contentProvider: event.message.contentProvider,
    });

    const imageStream = await lineClient.getMessageContent(event.message.id);
    const watermarkedImage = await addImagePlaceholder({
        imageStream,
        senderName: userProfile.displayName,
        timestamp: event.timestamp,
    });
    const uploadedFile = await uploadImageToDrive({
        fileName: `line-image-${event.message.id}-${event.timestamp}.jpg`,
        mimeType: "image/jpeg",
        stream: bufferToStream(watermarkedImage),
    });

    console.log("Uploaded image to Google Drive:", uploadedFile);

    return lineClient.replyMessage({
        replyToken: event.replyToken,
        messages: [
            buildImageUploadedFlex({
                event,
                uploadedFile,
                userProfile,
            }),
        ],
    });
}

async function handleJoinEvent(event: line.webhook.JoinEvent) {
    return lineClient.replyMessage({
        replyToken: event.replyToken,
        messages: [
            buildGroupWelcomeFlex(),
            buildCommandHelpFlex(),
        ],
    });
}

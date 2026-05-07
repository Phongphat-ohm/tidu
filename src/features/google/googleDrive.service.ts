import { google } from "googleapis";
import type { drive_v3 } from "googleapis";
import type { Readable } from "node:stream";
import { env } from "../../config/env.js";

export const GOOGLE_DRIVE_SCOPES = [
    "https://www.googleapis.com/auth/drive",
];

type UploadImageToDriveInput = {
    fileName: string;
    mimeType: string;
    stream: Readable;
};

export type UploadedDriveFile = {
    id: string;
    name: string;
    webViewLink?: string;
};

let driveClient: drive_v3.Drive | null = null;

export function createGoogleOAuthClient() {
    return new google.auth.OAuth2(
        env.google.clientId(),
        env.google.clientSecret(),
        env.google.redirectUri(),
    );
}

export function getGoogleAuthUrl() {
    const oauth2Client = createGoogleOAuthClient();

    return oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: GOOGLE_DRIVE_SCOPES,
    });
}

async function getDriveClient() {
    if (driveClient) {
        return driveClient;
    }

    const oauth2Client = createGoogleOAuthClient();
    oauth2Client.setCredentials({
        refresh_token: env.google.refreshToken(),
    });

    driveClient = google.drive({ version: "v3", auth: oauth2Client });
    return driveClient;
}

export async function uploadImageToDrive({
    fileName,
    mimeType,
    stream,
}: UploadImageToDriveInput): Promise<UploadedDriveFile> {
    const drive = await getDriveClient();

    const response = await drive.files.create({
        supportsAllDrives: true,
        requestBody: {
            name: fileName,
            parents: [env.google.driveFolderId()],
        },
        media: {
            mimeType,
            body: stream,
        },
        fields: "id,name,webViewLink",
    });

    if (!response.data.id || !response.data.name) {
        throw new Error("Google Drive did not return uploaded file metadata");
    }

    return {
        id: response.data.id,
        name: response.data.name,
        webViewLink: response.data.webViewLink ?? undefined,
    };
}

export async function countDriveImages(): Promise<number> {
    const drive = await getDriveClient();
    let pageToken: string | undefined;
    let count = 0;

    do {
        const response = await drive.files.list({
            supportsAllDrives: true,
            includeItemsFromAllDrives: true,
            q: [
                `'${env.google.driveFolderId()}' in parents`,
                "mimeType contains 'image/'",
                "trashed = false",
            ].join(" and "),
            fields: "nextPageToken,files(id)",
            pageSize: 1000,
            pageToken,
        });

        count += response.data.files?.length || 0;
        pageToken = response.data.nextPageToken ?? undefined;
    } while (pageToken);

    return count;
}

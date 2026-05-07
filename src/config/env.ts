export function requiredEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`${name} is required`);
    }

    return value;
}

export function optionalEnv(name: string): string | undefined {
    return process.env[name];
}

export const env = {
    port: process.env.PORT || 3001,
    line: {
        channelSecret: requiredEnv("CHANNEL_SECRET"),
        channelAccessToken:
            process.env.CHANNEL_ACCESS_TOKEN ||
            requiredEnv("CHANEL_ACCESS_TOKEN"),
        pushToId: () => requiredEnv("LINE_PUSH_TO_ID"),
    },
    google: {
        clientId: () => requiredEnv("GOOGLE_CLIENT_ID"),
        clientSecret: () => requiredEnv("GOOGLE_CLIENT_SECRET"),
        redirectUri: () =>
            optionalEnv("GOOGLE_REDIRECT_URI") ||
            "http://localhost:3001/google/callback",
        refreshToken: () => requiredEnv("GOOGLE_REFRESH_TOKEN"),
        driveFolderId: () => requiredEnv("GOOGLE_DRIVE_FOLDER_ID"),
    },
};

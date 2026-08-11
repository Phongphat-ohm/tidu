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
    storage: {
        endpoint: () => requiredEnv("S3_ENDPOINT"),
        accessKeyId: () => requiredEnv("S3_ACCESS_KEY_ID"),
        secretAccessKey: () => requiredEnv("S3_SECRET_ACCESS_KEY"),
        bucketName: () => requiredEnv("S3_BUCKET_NAME"),
        region: () => optionalEnv("S3_REGION") || "us-east-1",
        publicUrl: () => requiredEnv("S3_PUBLIC_URL"),
    },
};

import sharp from "sharp";
import { Readable } from "node:stream";

type AddImagePlaceholderInput = {
    imageStream: Readable;
    senderName: string;
    timestamp: number;
};

export async function addImagePlaceholder({
    imageStream,
    senderName,
    timestamp,
}: AddImagePlaceholderInput): Promise<Buffer> {
    const inputBuffer = await streamToBuffer(imageStream);
    const image = sharp(inputBuffer).rotate();
    const metadata = await image.metadata();
    const width = metadata.width || 1200;
    const height = metadata.height || 1200;
    const label = truncateLabel(
        `${senderName} • ${formatModernDate(new Date(timestamp))}`,
        64,
    );

    const fontSize = Math.max(10, Math.round(Math.min(width, height) * 0.016));
    const paddingInline = Math.round(fontSize * 0.9);
    const paddingBlock = Math.round(fontSize * 0.62);
    const estimatedTextLength = Math.round(label.length * fontSize * 0.5);
    const overlayHeight = Math.round(
        Math.min(height - 10, estimatedTextLength + paddingInline * 2),
    );
    const overlayWidth = Math.round(fontSize + paddingBlock * 2);
    const radius = Math.round(overlayWidth / 2);
    const textX = Math.round(overlayWidth / 2 + fontSize * 0.32);
    const textY = Math.round(overlayHeight - paddingInline);
    const overlayTop = Math.round(Math.max(5, height - overlayHeight - 5));

    const overlay = Buffer.from(
        [
            `<svg width="${overlayWidth}" height="${overlayHeight}" viewBox="0 0 ${overlayWidth} ${overlayHeight}" xmlns="http://www.w3.org/2000/svg">`,
            `<rect x="0.5" y="0.5" width="${overlayWidth - 1}" height="${overlayHeight - 1}" rx="${radius}" fill="rgba(15,23,42,0.30)" stroke="rgba(255,255,255,0.20)" stroke-width="1"/>`,
            `<g transform="translate(${textX}, ${textY}) rotate(-90)">`,
            `<text x="0.5" y="-0.5" dominant-baseline="middle" font-family="Inter, Arial, Tahoma, sans-serif" font-size="${fontSize}" font-weight="500" fill="rgba(255,255,255,0.80)" letter-spacing="0.35">${escapeXml(label)}</text>`,
            "</g>",
            "</svg>",
        ].join(""),
    );

    return image
        .composite([
            {
                input: overlay,
                left: 5,
                top: overlayTop,
            },
        ])
        .jpeg({ quality: 92 })
        .toBuffer();
}

export function bufferToStream(buffer: Buffer): Readable {
    return Readable.from(buffer);
}

async function streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Buffer[] = [];

    for await (const chunk of stream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    return Buffer.concat(chunks);
}

function formatModernDate(date: Date): string {
    const formatter = new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok",
    }).formatToParts(date);

    const parts: Record<string, string> = {};
    formatter.forEach(({ type, value }) => {
        parts[type] = value;
    });

    return `${parts.day} ${parts.month} ${parts.year} ${parts.hour}:${parts.minute}`;
}

function truncateLabel(value: string, maxLength: number): string {
    if (value.length <= maxLength) {
        return value;
    }

    return `${value.slice(0, maxLength - 3)}...`;
}

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

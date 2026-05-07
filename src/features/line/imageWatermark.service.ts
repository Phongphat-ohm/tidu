import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { join } from "node:path";
import { Readable } from "node:stream";

type AddImagePlaceholderInput = {
    imageStream: Readable;
    senderName: string;
    timestamp: number;
};

const kanitFontPath = join(
    process.cwd(),
    "public",
    "fonts",
    "Kanit-Regular.ttf",
);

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
    const paddingX = Math.round(fontSize * 0.9);
    const paddingY = Math.round(fontSize * 0.62);
    const estimatedTextWidth = Math.round(label.length * fontSize * 0.5);
    const horizontalOverlayWidth = Math.round(
        Math.min(height - 10, estimatedTextWidth + paddingX * 2),
    );
    const horizontalOverlayHeight = Math.round(fontSize + paddingY * 2);
    const verticalOverlayHeight = horizontalOverlayWidth;
    const overlayTop = Math.round(Math.max(5, height - verticalOverlayHeight - 5));
    const overlay = await renderWatermarkOverlayPng({
        label,
        width: horizontalOverlayWidth,
        height: horizontalOverlayHeight,
        fontSize,
        paddingX,
    });
    const rotatedOverlay = await sharp(overlay)
        .rotate(-90, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    return image
        .composite([
            {
                input: rotatedOverlay,
                left: 5,
                top: overlayTop,
            },
        ])
        .jpeg({ quality: 92 })
        .toBuffer();
}

type RenderWatermarkOverlayPngInput = {
    label: string;
    width: number;
    height: number;
    fontSize: number;
    paddingX: number;
};

async function renderWatermarkOverlayPng({
    label,
    width,
    height,
    fontSize,
    paddingX,
}: RenderWatermarkOverlayPngInput): Promise<Buffer> {
    const radius = Math.round(height / 2);
    const textY = Math.round(height / 2);
    const svg = [
        `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`,
        `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="rgba(15,23,42,0.30)" stroke="rgba(255,255,255,0.20)" stroke-width="1"/>`,
        `<text x="${paddingX}" y="${textY}" dominant-baseline="middle" font-family="Kanit" font-size="${fontSize}" font-weight="400" fill="rgba(255,255,255,0.82)" letter-spacing="0.35">${escapeXml(label)}</text>`,
        "</svg>",
    ].join("");
    const renderer = new Resvg(svg, {
        font: {
            fontFiles: [kanitFontPath],
            loadSystemFonts: false,
            defaultFontFamily: "Kanit",
        },
    });

    return Buffer.from(renderer.render().asPng());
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

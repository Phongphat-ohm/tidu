import type * as line from "@line/bot-sdk";
import { optionalEnv } from "../../config/env.ts";
import type { UploadedDriveFile } from "../google/googleDrive.service.ts";
import type { LineUserProfile } from "./line.profiles.ts";

type BuildImageUploadedFlexInput = {
    event: line.webhook.MessageEvent;
    uploadedFile: UploadedDriveFile;
    userProfile: LineUserProfile;
};

export function buildImageUploadedFlex({
    event,
    uploadedFile,
    userProfile,
}: BuildImageUploadedFlexInput): line.messagingApi.FlexMessage {
    const fileUrl = createDriveFileUrl(uploadedFile);
    const uploadedAt = formatThaiDate(new Date(event.timestamp));

    return {
        type: "flex",
        altText: "เพิ่มรูปภาพสำเร็จ",
        contents: {
            type: "bubble",
            header: {
                type: "box",
                layout: "horizontal",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "ยินดีด้วยยยยย!!",
                                color: "#FB923C",
                            },
                            {
                                type: "text",
                                text: "เพิ่มรูปภาพวันนี้สำเร็จแล้ว",
                                weight: "bold",
                                size: "lg",
                                wrap: true,
                                color: "#22C55E",
                            },
                            {
                                type: "box",
                                layout: "horizontal",
                                contents: [
                                    {
                                        type: "box",
                                        layout: "vertical",
                                        contents: [
                                            {
                                                type: "text",
                                                text: "เมื่อ:",
                                                size: "xs",
                                                color: "#0F172A",
                                            },
                                        ],
                                        width: "30px",
                                    },
                                    {
                                        type: "text",
                                        text: uploadedAt,
                                        size: "xs",
                                        color: "#64748B",
                                    },
                                ],
                            },
                        ],
                        paddingAll: "0px",
                        width: "180px",
                    },
                    {
                        type: "image",
                        url: getCheckImageUrl(),
                        size: "100px",
                        offsetEnd: "0px",
                        offsetBottom: "0px",
                    },
                ],
                backgroundColor: "#EEF4FF",
                alignItems: "center",
            },
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "ดาวโหลดรูปภาพ",
                                align: "center",
                                color: "#F8FBFF",
                                weight: "bold",
                            },
                        ],
                        paddingAll: "10px",
                        backgroundColor: "#2563EB",
                        cornerRadius: "8px",
                        action: {
                            type: "uri",
                            label: "ดาวโหลด",
                            uri: fileUrl,
                        },
                    },
                ],
            },
            footer: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "separator",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: `เพิ่มโดย: ${userProfile.displayName}`,
                                size: "xs",
                                align: "center",
                                weight: "bold",
                                wrap: true,
                            },
                        ],
                        paddingAll: "10px",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                size: "10px",
                                align: "center",
                                color: "#64748B",
                                text: uploadedFile.id,
                            },
                        ],
                        position: "absolute",
                        offsetBottom: "2px",
                        width: "100%",
                        offsetStart: "0px",
                    },
                ],
            },
        },
    };
}

export function buildLineErrorFlex(err: unknown): line.messagingApi.FlexMessage {
    const message =
        err instanceof Error ? err.message : "Unexpected error occurred";

    return {
        type: "flex",
        altText: "อัปโหลดรูปภาพไม่สำเร็จ",
        contents: {
            type: "bubble",
            header: {
                type: "box",
                layout: "horizontal",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "TidU แจ้งเตือน 🐔📸",
                                color: "#FB923C",
                                size: "sm",
                                weight: "bold",
                            },
                            {
                                type: "text",
                                text: "อัปโหลดรูปภาพไม่สำเร็จ",
                                weight: "bold",
                                size: "lg",
                                wrap: true,
                                color: "#DC2626",
                                margin: "sm",
                            },
                            {
                                type: "text",
                                text: "เกิดข้อผิดพลาดระหว่างบันทึกรูปภาพวันนี้",
                                size: "xs",
                                color: "#7F1D1D",
                                wrap: true,
                                margin: "sm",
                            },
                        ],
                        paddingAll: "0px",
                        width: "185px",
                    },
                    {
                        type: "image",
                        url: getErrorImageUrl(),
                        size: "100px",
                        offsetEnd: "0px",
                        offsetBottom: "0px",
                    },
                ],
                backgroundColor: "#FEF2F2",
                alignItems: "center",
                paddingAll: "16px",
            },
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "สถานะ",
                                size: "xs",
                                color: "#64748B",
                                align: "center",
                            },
                            {
                                type: "text",
                                text: "บันทึกรูปภาพไม่สำเร็จ",
                                size: "lg",
                                weight: "bold",
                                color: "#EF4444",
                                align: "center",
                                margin: "sm",
                                wrap: true,
                            },
                        ],
                        backgroundColor: "#FEF2F2",
                        cornerRadius: "10px",
                        paddingAll: "12px",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "คำแนะนำ",
                                size: "xs",
                                color: "#64748B",
                                weight: "bold",
                            },
                            {
                                type: "text",
                                text: "กรุณาตรวจสอบการตั้งค่า Google Drive หรือสิทธิ์การเข้าถึงไฟล์ แล้วลองส่งรูปภาพใหม่อีกครั้ง",
                                wrap: true,
                                size: "sm",
                                color: "#334155",
                                margin: "sm",
                            },
                        ],
                        backgroundColor: "#F8FAFC",
                        cornerRadius: "10px",
                        paddingAll: "12px",
                        margin: "md",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "รายละเอียดข้อผิดพลาด",
                                size: "xs",
                                color: "#64748B",
                                weight: "bold",
                            },
                            {
                                type: "text",
                                text: message,
                                wrap: true,
                                size: "xs",
                                color: "#64748B",
                                margin: "sm",
                            },
                        ],
                        backgroundColor: "#F1F5F9",
                        cornerRadius: "10px",
                        paddingAll: "12px",
                        margin: "sm",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "ลองส่งรูปใหม่อีกครั้ง",
                                align: "center",
                                color: "#F8FBFF",
                                weight: "bold",
                            },
                        ],
                        paddingAll: "12px",
                        backgroundColor: "#DC2626",
                        cornerRadius: "8px",
                        margin: "md",
                        action: {
                            type: "message",
                            label: "ลองส่งรูปใหม่อีกครั้ง",
                            text: "ส่งรูปภาพวันนี้",
                        },
                    },
                ],
                paddingAll: "16px",
            },
            footer: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "separator",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "ไม่เป็นไร ลองใหม่ได้เลย TidU ยังอยู่ตรงนี้ 🐔📸",
                                size: "xs",
                                align: "center",
                                weight: "bold",
                                color: "#0F172A",
                                wrap: true,
                            },
                        ],
                        paddingAll: "10px",
                    },
                ],
            },
        },
    };
}

export function buildPhotoReminderFlex(): line.messagingApi.FlexMessage {
    const reminderAt = formatThaiDate(new Date());

    return {
        type: "flex",
        altText: "TidU แจ้งเตือนส่งรูปวันนี้",
        contents: {
            "type": "bubble",
            "header": {
                "type": "box",
                "layout": "horizontal",
                "contents": [
                    {
                        "type": "box",
                        "layout": "vertical",
                        "contents": [
                            {
                                "type": "text",
                                "text": "TidU แจ้งเตือน 🐔📸",
                                "color": "#FB923C",
                                "size": "sm",
                                "weight": "bold"
                            },
                            {
                                "type": "text",
                                "text": "วันนี้ส่งรูปแล้ว\nหรือยัง?",
                                "weight": "bold",
                                "size": "lg",
                                "wrap": true,
                                "color": "#2563EB",
                                "margin": "sm"
                            },
                            {
                                "type": "box",
                                "layout": "horizontal",
                                "contents": [
                                    {
                                        "type": "box",
                                        "layout": "vertical",
                                        "contents": [
                                            {
                                                "type": "text",
                                                "text": "เมื่อ:",
                                                "size": "xs",
                                                "color": "#0F172A"
                                            }
                                        ],
                                        "width": "35px"
                                    },
                                    {
                                        "type": "text",
                                        "text": reminderAt,
                                        "size": "xs",
                                        "color": "#64748B",
                                        "wrap": true
                                    }
                                ]
                            }
                        ],
                        "paddingAll": "0px",
                        "width": "185px"
                    },
                    {
                        "type": "image",
                        "url": "https://elf-quiet-early.ngrok-free.app/images/chickwebp/question.webp",
                        "size": "100px",
                        "offsetEnd": "0px",
                        "offsetBottom": "0px"
                    }
                ],
                "backgroundColor": "#EEF4FF",
                "alignItems": "center",
                "paddingAll": "16px"
            },
            "body": {
                "type": "box",
                "layout": "vertical",
                "contents": [
                    {
                        "type": "text",
                        "text": "อย่าลืมบันทึกโมเมนต์วันนี้ เพื่อเก็บเส้นทางจนกว่าจะติดมหาลัย 🎓✨",
                        "size": "xs",
                        "color": "#64748B",
                        "wrap": true,
                        "margin": "sm",
                        "align": "center"
                    },
                    {
                        "type": "box",
                        "layout": "vertical",
                        "contents": [
                            {
                                "type": "text",
                                "text": "ดูวิธีส่งรูป",
                                "align": "center",
                                "color": "#2563EB",
                                "weight": "bold"
                            }
                        ],
                        "paddingAll": "11px",
                        "backgroundColor": "#EFF6FF",
                        "cornerRadius": "8px",
                        "margin": "sm",
                        "action": {
                            "type": "message",
                            "label": "ดูวิธีส่งรูป",
                            "text": "กุ๊กกุ๊กดูวิธีส่งรูป"
                        }
                    }
                ],
                "paddingAll": "16px"
            },
            "footer": {
                "type": "box",
                "layout": "vertical",
                "contents": [
                    {
                        "type": "separator"
                    },
                    {
                        "type": "box",
                        "layout": "vertical",
                        "contents": [
                            {
                                "type": "text",
                                "text": "เป้าหมาย: ถ่ายรูปไปเรื่อย ๆ จนกว่าจะติดมหาลัย",
                                "size": "xs",
                                "align": "center",
                                "weight": "bold",
                                "color": "#0F172A",
                                "wrap": true
                            },
                            {
                                "type": "text",
                                "text": "TidU จะคอยเตือนให้ทำต่อเนื่องทุกวัน 🐔📸",
                                "size": "10px",
                                "align": "center",
                                "color": "#64748B",
                                "wrap": true,
                                "margin": "sm"
                            }
                        ],
                        "paddingAll": "10px"
                    }
                ]
            }
        },
    };
}

export function buildImageCountFlex(imageCount: number): line.messagingApi.FlexMessage {
    const checkedAt = formatThaiDate(new Date());

    return {
        type: "flex",
        altText: `มีรูปภาพทั้งหมด ${imageCount} รูป`,
        contents: {
            type: "bubble",
            header: {
                type: "box",
                layout: "horizontal",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "TidU สรุปคลังรูป 🐔📸",
                                color: "#FB923C",
                                size: "sm",
                                weight: "bold",
                            },
                            {
                                type: "text",
                                text: "ตอนนี้มีรูปทั้งหมด",
                                weight: "bold",
                                size: "lg",
                                wrap: true,
                                color: "#2563EB",
                                margin: "sm",
                            },
                            {
                                type: "text",
                                text: checkedAt,
                                size: "xs",
                                color: "#64748B",
                                wrap: true,
                                margin: "sm",
                            },
                        ],
                        paddingAll: "0px",
                        width: "185px",
                    },
                    {
                        type: "image",
                        url: getAssetUrl("information.webp"),
                        size: "100px",
                        offsetEnd: "0px",
                        offsetBottom: "0px",
                    },
                ],
                backgroundColor: "#EEF4FF",
                alignItems: "center",
                paddingAll: "16px",
            },
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: String(imageCount),
                                size: "5xl",
                                weight: "bold",
                                align: "center",
                                color: "#16A34A",
                            },
                            {
                                type: "text",
                                text: "รูปภาพใน Google Drive",
                                size: "sm",
                                align: "center",
                                color: "#334155",
                                margin: "sm",
                                wrap: true,
                            },
                        ],
                        backgroundColor: "#F0FDF4",
                        cornerRadius: "12px",
                        paddingAll: "16px",
                    },
                ],
                paddingAll: "16px",
            },
            footer: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "separator",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "นับเฉพาะไฟล์ image/* ในโฟลเดอร์ Google Drive ที่ตั้งค่าไว้",
                                size: "xs",
                                align: "center",
                                color: "#64748B",
                                wrap: true,
                            },
                        ],
                        paddingAll: "10px",
                    },
                ],
            },
        },
    };
}

export function buildCommandHelpFlex(): line.messagingApi.FlexMessage {
    return {
        type: "flex",
        altText: "รายการคำสั่ง TidU",
        contents: {
            type: "bubble",
            header: {
                type: "box",
                layout: "horizontal",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "TidU Command Center 🐔",
                                color: "#FB923C",
                                size: "sm",
                                weight: "bold",
                            },
                            {
                                type: "text",
                                text: "อยากให้ช่วยอะไรดี?",
                                weight: "bold",
                                size: "lg",
                                wrap: true,
                                color: "#2563EB",
                                margin: "sm",
                            },
                            {
                                type: "text",
                                text: "กดปุ่มด้านล่างเพื่อส่งคำสั่งได้ทันที",
                                size: "xs",
                                color: "#64748B",
                                wrap: true,
                                margin: "sm",
                            },
                        ],
                        paddingAll: "0px",
                        width: "185px",
                    },
                    {
                        type: "image",
                        url: getAssetUrl("information.webp"),
                        size: "100px",
                        offsetEnd: "0px",
                        offsetBottom: "0px",
                    },
                ],
                backgroundColor: "#EEF4FF",
                alignItems: "center",
                paddingAll: "16px",
            },
            body: {
                type: "box",
                layout: "vertical",
                spacing: "sm",
                contents: [
                    commandButton(
                        "ดูวิธีส่งรูป",
                        "กุ๊กกุ๊กดูวิธีส่งรูป",
                        "#EFF6FF",
                        "#2563EB",
                    ),
                    commandButton(
                        "นับจำนวนรูปทั้งหมด",
                        "กุ๊กกุ๊กมีกี่รูป",
                        "#F0FDF4",
                        "#16A34A",
                    ),
                    commandButton(
                        "ดูรายการคำสั่ง",
                        "กุ๊กกุ๊กช่วย",
                        "#FFF7ED",
                        "#FB923C",
                    ),
                ],
                paddingAll: "16px",
            },
            footer: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "separator",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "ใช้รูปแบบ: กุ๊กกุ๊ก + คำสั่ง",
                                size: "xs",
                                align: "center",
                                color: "#64748B",
                                wrap: true,
                            },
                        ],
                        paddingAll: "10px",
                    },
                ],
            },
        },
    };
}

export function buildGroupWelcomeFlex(): line.messagingApi.FlexMessage {
    return {
        type: "flex",
        altText: "ยินดีต้อนรับ TidU",
        contents: {
            type: "bubble",
            header: {
                type: "box",
                layout: "horizontal",
                contents: [
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "TidU มาแล้ว 🐔📸",
                                color: "#FB923C",
                                size: "sm",
                                weight: "bold",
                            },
                            {
                                type: "text",
                                text: "ขอบคุณที่เชิญเข้ากลุ่ม!",
                                weight: "bold",
                                size: "lg",
                                wrap: true,
                                color: "#2563EB",
                                margin: "sm",
                            },
                            {
                                type: "text",
                                text: "ส่งรูปภาพเข้ามาได้เลย เดี๋ยว TidU จะบันทึกลง Google Drive ให้",
                                size: "xs",
                                color: "#64748B",
                                wrap: true,
                                margin: "sm",
                            },
                        ],
                        paddingAll: "0px",
                        width: "185px",
                    },
                    {
                        type: "image",
                        url: getAssetUrl("information.webp"),
                        size: "100px",
                        offsetEnd: "0px",
                        offsetBottom: "0px",
                    },
                ],
                backgroundColor: "#EEF4FF",
                alignItems: "center",
                paddingAll: "16px",
            },
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "text",
                        text: "พิมพ์ กุ๊กกุ๊กช่วย เพื่อดูคำสั่งทั้งหมด หรือกดเมนูช่วยเหลือถัดไปได้เลย",
                        wrap: true,
                        size: "sm",
                        align: "center",
                        color: "#334155",
                    },
                ],
                paddingAll: "16px",
            },
            footer: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "separator",
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        contents: [
                            {
                                type: "text",
                                text: "เป้าหมาย: ถ่ายรูปไปเรื่อย ๆ จนกว่าจะติดมหาลัย",
                                size: "xs",
                                align: "center",
                                color: "#64748B",
                                wrap: true,
                            },
                        ],
                        paddingAll: "10px",
                    },
                ],
            },
        },
    };
}

function commandButton(
    label: string,
    command: string,
    backgroundColor: string,
    textColor: string,
): line.messagingApi.FlexBox {
    return {
        type: "box",
        layout: "vertical",
        contents: [
            {
                type: "text",
                text: label,
                align: "center",
                color: textColor,
                weight: "bold",
            },
            {
                type: "text",
                text: command,
                align: "center",
                color: "#64748B",
                size: "10px",
                margin: "xs",
                wrap: true,
            },
        ],
        paddingAll: "11px",
        backgroundColor,
        cornerRadius: "8px",
        action: {
            type: "message",
            label,
            text: command,
        },
    };
}

function createDriveFileUrl(uploadedFile: UploadedDriveFile): string {
    return (
        uploadedFile.webViewLink ||
        `https://drive.google.com/file/d/${uploadedFile.id}/view`
    );
}

function formatThaiDate(date: Date): string {
    return new Intl.DateTimeFormat("th-TH", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok",
    }).format(date);
}

function getCheckImageUrl(): string {
    return getAssetUrl("check.webp");
}

function getInformationImageUrl(): string {
    return getAssetUrl("information.webp");
}

function getErrorImageUrl(): string {
    return getAssetUrl("error.webp");
}

function getAssetUrl(fileName: string): string {
    const serverUrl =
        optionalEnv("SERVER_URL") || "https://elf-quiet-early.ngrok-free.app";

    return `${serverUrl.replace(/\/$/, "")}/images/chickwebp/${fileName}`;
}

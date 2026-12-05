import type { SendInput, SendResult, WhatsAppProvider } from "@/lib/providers/types";

const API_VERSION = process.env.WHATSAPP_API_VERSION || "v21.0";

export function isCloudApiConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN);
}

/**
 * Official WhatsApp Business Cloud API provider.
 * Requires a WhatsApp Business Platform account and a registered business number.
 * It does NOT connect to a personal WhatsApp account.
 */
export const cloudApiProvider: WhatsAppProvider = {
  id: "cloud_api",
  name: "WhatsApp Business Cloud API",
  capabilities: {
    send: true,
    deliveryStatus: true,
    inboundReplies: true,
    templates: true,
  },
  async send(input: SendInput): Promise<SendResult> {
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const token = process.env.WHATSAPP_ACCESS_TOKEN;

    if (!phoneNumberId || !token) {
      return {
        ok: false,
        providerId: null,
        status: "failed",
        error: "Cloud API is not configured (missing phone number ID or access token).",
        released: true,
      };
    }

    try {
      const response = await fetch(
        `https://graph.facebook.com/${API_VERSION}/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: input.to.replace(/^\+/, ""),
            type: "text",
            text: { preview_url: false, body: input.body },
          }),
        },
      );

      const payload = (await response.json().catch(() => null)) as
        | {
            messages?: Array<{ id?: string }>;
            error?: { message?: string; code?: number; error_subcode?: number };
          }
        | null;

      if (!response.ok) {
        // Meta rejected the request before accepting it, so the reservation can be released.
        return {
          ok: false,
          providerId: null,
          status: "failed",
          error: payload?.error?.message ?? `Cloud API rejected the message (HTTP ${response.status}).`,
          released: true,
        };
      }

      return {
        ok: true,
        providerId: payload?.messages?.[0]?.id ?? null,
        status: "submitted",
      };
    } catch (error) {
      return {
        ok: false,
        providerId: null,
        status: "failed",
        error:
          error instanceof Error
            ? `Network error while contacting Cloud API: ${error.message}`
            : "Unknown network error while contacting Cloud API.",
        released: false,
      };
    }
  },
};

import type { SendInput, SendResult, WhatsAppProvider } from "@/lib/providers/types";
import { uid } from "@/lib/utils";

/**
 * Demo provider — simulates submission. It never contacts WhatsApp or any phone number.
 */
export const demoProvider: WhatsAppProvider = {
  id: "demo",
  name: "Demo Provider (safe sandbox)",
  capabilities: {
    send: true,
    deliveryStatus: true,
    inboundReplies: false,
    templates: true,
  },
  async send(input: SendInput): Promise<SendResult> {
    if (!input.to || !input.to.startsWith("+")) {
      return {
        ok: false,
        providerId: null,
        status: "failed",
        error: "Invalid recipient phone number.",
        released: true,
      };
    }
    return {
      ok: true,
      providerId: `demo_${uid("msg")}`,
      status: "submitted",
    };
  },
};

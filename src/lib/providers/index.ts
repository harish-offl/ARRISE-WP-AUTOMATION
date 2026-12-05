import type { WhatsAppProvider } from "@/lib/providers/types";
import { demoProvider } from "@/lib/providers/demo";
import { cloudApiProvider, isCloudApiConfigured } from "@/lib/providers/cloud-api";

export type { WhatsAppProvider, SendInput, SendResult } from "@/lib/providers/types";
export { demoProvider, cloudApiProvider, isCloudApiConfigured };

/**
 * Resolves the active provider from the server environment, falling back to demo
 * whenever the official provider is not fully configured.
 */
export function getProvider(requested?: string | null): WhatsAppProvider {
  const kind = (requested || process.env.WHATSAPP_PROVIDER || "demo").toLowerCase();
  if (kind === "cloud_api" && isCloudApiConfigured()) {
    return cloudApiProvider;
  }
  return demoProvider;
}

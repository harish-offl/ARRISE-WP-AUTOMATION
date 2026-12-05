export type ProviderCapabilities = {
  send: boolean;
  deliveryStatus: boolean;
  inboundReplies: boolean;
  templates: boolean;
};

export type SendInput = {
  to: string;
  body: string;
  idempotencyKey: string;
};

export type SendResult = {
  ok: boolean;
  providerId: string | null;
  status: "submitted" | "sent" | "failed";
  error?: string;
  /** True when the provider explicitly did not accept the message, so quota can be released. */
  released?: boolean;
};

export type WhatsAppProvider = {
  id: "demo" | "cloud_api";
  name: string;
  capabilities: ProviderCapabilities;
  send: (input: SendInput) => Promise<SendResult>;
};

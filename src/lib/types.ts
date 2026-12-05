export type ConsentStatus = "unknown" | "granted" | "denied";

export type Contact = {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  city: string;
  category: string;
  websiteStatus: "none" | "outdated" | "active" | "unknown";
  websiteUrl: string;
  source: string;
  notes: string;
  consentStatus: ConsentStatus;
  consentDate: string | null;
  tags: string[];
  groupIds: string[];
  createdAt: string;
};

export type ContactGroup = {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
};

export type MessageTemplate = {
  id: string;
  name: string;
  category: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "running"
  | "paused"
  | "completed"
  | "failed";

export type Campaign = {
  id: string;
  name: string;
  groupId: string;
  templateId: string;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  tone: string;
  dailyLimit: number;
};

export type MessageStatus =
  | "queued"
  | "submitted"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export type CampaignMessage = {
  id: string;
  campaignId: string;
  contactId: string;
  contactName: string;
  phone: string;
  body: string;
  status: MessageStatus;
  providerId: string | null;
  error: string | null;
  createdAt: string;
  sentAt: string | null;
};

export type ChatMessage = {
  id: string;
  direction: "inbound" | "outbound";
  body: string;
  status: MessageStatus;
  createdAt: string;
};

export type Conversation = {
  id: string;
  contactId: string;
  messages: ChatMessage[];
  unread: number;
  assignedTo: string | null;
  updatedAt: string;
};

export type FollowUp = {
  id: string;
  contactId: string;
  note: string;
  dueDate: string;
  status: "open" | "done";
  createdAt: string;
};

export type SuppressionRecord = {
  id: string;
  contactId: string;
  phone: string;
  reason: string;
  createdAt: string;
};

export type DailyUsage = {
  day: string;
  sent: number;
  reserved: number;
};

export type AuditLog = {
  id: string;
  action: string;
  detail: string;
  createdAt: string;
};

export type ProviderKind = "demo" | "cloud_api" | "personal";

export type ConnectionState = {
  provider: ProviderKind;
  status: "connected" | "disconnected" | "action_required";
  displayName: string;
  phoneNumber: string;
  capabilities: {
    send: boolean;
    deliveryStatus: boolean;
    inboundReplies: boolean;
    templates: boolean;
  };
  lastCheckedAt: string | null;
};

export type AppSettings = {
  businessName: string;
  senderName: string;
  timezone: string;
  dailyLimit: number;
  defaultTone: string;
  defaultLength: "short" | "medium" | "long";
  provider: ProviderKind;
  approvalRequired: boolean;
  aiModel: string;
};

export type AppData = {
  contacts: Contact[];
  groups: ContactGroup[];
  templates: MessageTemplate[];
  campaigns: Campaign[];
  messages: CampaignMessage[];
  conversations: Conversation[];
  followUps: FollowUp[];
  suppression: SuppressionRecord[];
  usage: DailyUsage[];
  auditLogs: AuditLog[];
  settings: AppSettings;
  connection: ConnectionState;
};

export type ImportRow = {
  name: string;
  businessName: string;
  phone: string;
  email: string;
  city: string;
  category: string;
  websiteStatus: string;
  websiteUrl: string;
  source: string;
  notes: string;
  consentStatus: string;
  consentDate: string;
  tags: string;
};

export type ImportValidation = {
  row: ImportRow;
  normalizedPhone: string;
  valid: boolean;
  duplicate: boolean;
  suppressed: boolean;
  noConsent: boolean;
  errors: string[];
};

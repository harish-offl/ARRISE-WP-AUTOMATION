import type { ActivityPoint } from "@/components/charts";
import type { AppData, CampaignMessage } from "@/lib/types";
import { dayKey } from "@/lib/quota";
import { isEligible } from "@/lib/eligibility";

export function lastNDays(count: number, timeZone: string): { day: string; label: string }[] {
  const formatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone,
  });
  const result: { day: string; label: string }[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    result.push({ day: dayKey(date, timeZone), label: formatter.format(date) });
  }
  return result;
}

function isDelivered(status: CampaignMessage["status"]) {
  return status === "delivered" || status === "read";
}

export function activitySeries(
  data: Pick<AppData, "messages">,
  days: number,
  timeZone: string,
): ActivityPoint[] {
  const buckets = new Map<string, ActivityPoint>();
  for (const item of lastNDays(days, timeZone)) {
    buckets.set(item.day, { label: item.label, sent: 0, delivered: 0, failed: 0 });
  }
  for (const message of data.messages) {
    const key = dayKey(new Date(message.createdAt), timeZone);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (message.status === "failed") {
      bucket.failed += 1;
    } else {
      bucket.sent += 1;
      if (isDelivered(message.status)) bucket.delivered += 1;
    }
  }
  return Array.from(buckets.values());
}

export type CampaignStats = {
  total: number;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
};

export function campaignStats(
  data: Pick<AppData, "messages">,
  campaignId: string,
): CampaignStats {
  const messages = data.messages.filter((m) => m.campaignId === campaignId);
  const delivered = messages.filter((m) => isDelivered(m.status));
  return {
    total: messages.length,
    sent: messages.filter((m) => m.status !== "failed" && m.status !== "queued").length,
    delivered: delivered.length,
    read: messages.filter((m) => m.status === "read").length,
    failed: messages.filter((m) => m.status === "failed").length,
  };
}

export function overallStats(data: AppData) {
  const messages = data.messages;
  const delivered = messages.filter((m) => isDelivered(m.status)).length;
  const failed = messages.filter((m) => m.status === "failed").length;
  const sent = messages.filter((m) => m.status !== "failed" && m.status !== "queued").length;
  const inbound = data.conversations.reduce(
    (sum, c) => sum + c.messages.filter((m) => m.direction === "inbound").length,
    0,
  );
  const outbound = data.conversations.reduce(
    (sum, c) => sum + c.messages.filter((m) => m.direction === "outbound").length,
    0,
  );
  const repliedConversations = data.conversations.filter((c) =>
    c.messages.some((m) => m.direction === "inbound"),
  ).length;
  const contactedConversations = data.conversations.length;
  return {
    totalLeads: data.contacts.length,
    eligibleContacts: data.contacts.filter((c) => isEligible(data, c)).length,
    suppressed: data.suppression.length,
    campaignsCompleted: data.campaigns.filter((c) => c.status === "completed").length,
    messagesSent: sent,
    delivered,
    failed,
    deliveryRate: sent ? Math.round((delivered / sent) * 1000) / 10 : 0,
    replyRate: contactedConversations
      ? Math.round((repliedConversations / contactedConversations) * 1000) / 10
      : 0,
    inbound,
    outbound,
    replies: inbound,
  };
}

export function statusBreakdown(data: Pick<AppData, "messages">) {
  const counts = {
    delivered: 0,
    read: 0,
    sent: 0,
    failed: 0,
    queued: 0,
  };
  for (const message of data.messages) {
    if (message.status === "delivered") counts.delivered += 1;
    else if (message.status === "read") counts.read += 1;
    else if (message.status === "failed") counts.failed += 1;
    else if (message.status === "queued" || message.status === "submitted") counts.queued += 1;
    else counts.sent += 1;
  }
  return [
    { name: "Read", value: counts.read, color: "#7c3aed" },
    { name: "Delivered", value: counts.delivered, color: "#25d366" },
    { name: "Sent", value: counts.sent, color: "#128c7e" },
    { name: "Failed", value: counts.failed, color: "#dc2626" },
    { name: "Queued", value: counts.queued, color: "#94a3b8" },
  ].filter((item) => item.value > 0);
}

export function toExcelRows(messages: CampaignMessage[], data: AppData) {
  const campaignName = new Map(data.campaigns.map((c) => [c.id, c.name]));
  return messages.map((message) => ({
    Date: new Date(message.createdAt).toISOString(),
    Campaign: campaignName.get(message.campaignId) ?? message.campaignId,
    Contact: message.contactName,
    Phone: message.phone,
    Status: message.status,
    Message: message.body,
    Error: message.error ?? "",
  }));
}

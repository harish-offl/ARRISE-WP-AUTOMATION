import type { AppData, Contact } from "@/lib/types";

export function isSuppressed(data: Pick<AppData, "suppression">, contact: Contact): boolean {
  return data.suppression.some(
    (record) => record.contactId === contact.id || record.phone === contact.phone,
  );
}

export function isEligible(data: Pick<AppData, "suppression">, contact: Contact): boolean {
  return contact.consentStatus === "granted" && !isSuppressed(data, contact);
}

export function contactsInGroup(data: Pick<AppData, "contacts">, groupId: string): Contact[] {
  return data.contacts.filter((contact) => contact.groupIds.includes(groupId));
}

export function eligibleInGroup(
  data: Pick<AppData, "contacts" | "suppression">,
  groupId: string,
): Contact[] {
  return contactsInGroup(data, groupId).filter((contact) => isEligible(data, contact));
}

export function campaignRecipients(data: Pick<AppData, "contacts">, groupId: string): Contact[] {
  return contactsInGroup(data, groupId);
}

export type CampaignEligibility = {
  total: number;
  eligible: number;
  withoutConsent: number;
  optedOut: number;
  alreadyMessaged: number;
  pending: number;
  estimatedDays: number;
};

export function campaignEligibility(
  data: Pick<AppData, "contacts" | "suppression" | "messages">,
  groupId: string,
  campaignId: string,
  dailyLimit: number,
  remainingToday: number,
): CampaignEligibility {
  const group = contactsInGroup(data, groupId);
  const messaged = new Set(
    data.messages.filter((m) => m.campaignId === campaignId).map((m) => m.contactId),
  );
  const eligible = group.filter((contact) => isEligible(data, contact));
  const pendingContacts = eligible.filter((contact) => !messaged.has(contact.id));
  const pending = pendingContacts.length;
  const messagesNow = Math.min(pending, remainingToday);
  const estimatedDays = pending === 0 ? 0 : Math.max(1, Math.ceil((pending - messagesNow) / Math.max(1, dailyLimit)) + (messagesNow > 0 ? 1 : 0));
  return {
    total: group.length,
    eligible: eligible.length,
    withoutConsent: group.filter((c) => c.consentStatus !== "granted").length,
    optedOut: group.filter((c) => isSuppressed(data, c)).length,
    alreadyMessaged: eligible.filter((c) => messaged.has(c.id)).length,
    pending,
    estimatedDays,
  };
}

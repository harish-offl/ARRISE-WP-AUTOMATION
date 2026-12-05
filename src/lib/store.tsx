"use client";

import * as React from "react";
import { toast } from "sonner";
import { createSeedData } from "@/lib/seed";
import { dayKey, getUsage, setUsage } from "@/lib/quota";
import { fillTemplate } from "@/lib/template";
import { eligibleInGroup } from "@/lib/eligibility";
import { uid } from "@/lib/utils";
import type {
  AppData,
  AppSettings,
  Campaign,
  CampaignMessage,
  ChatMessage,
  ConnectionState,
  Contact,
  ContactGroup,
  FollowUp,
  MessageStatus,
  MessageTemplate,
} from "@/lib/types";

const STORAGE_KEY = "arrisedigital.whatsapp.v1";

type StoreValue = {
  data: AppData;
  hydrated: boolean;
  todayUsage: ReturnType<typeof getUsage>;
  addContacts: (contacts: Contact[]) => { added: number; skipped: number };
  updateContact: (id: string, patch: Partial<Contact>) => void;
  deleteContacts: (ids: string[]) => void;
  addGroup: (input: Pick<ContactGroup, "name" | "description" | "color">) => ContactGroup;
  updateGroup: (id: string, patch: Partial<ContactGroup>) => void;
  deleteGroup: (id: string) => void;
  assignGroup: (contactIds: string[], groupId: string) => void;
  unassignGroup: (contactIds: string[], groupId: string) => void;
  addTemplate: (input: Pick<MessageTemplate, "name" | "category" | "body">) => MessageTemplate;
  updateTemplate: (id: string, patch: Partial<MessageTemplate>) => void;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;
  createCampaign: (input: {
    name: string;
    groupId: string;
    templateId: string;
    tone: string;
  }) => Campaign;
  updateCampaign: (id: string, patch: Partial<Campaign>) => void;
  deleteCampaign: (id: string) => void;
  startCampaign: (id: string) => { sent: number; remaining: number };
  pauseCampaign: (id: string) => void;
  resumeCampaign: (id: string) => void;
  cancelCampaign: (id: string) => void;
  optOut: (contactId: string, reason: string) => void;
  optIn: (contactId: string) => void;
  addFollowUp: (input: Pick<FollowUp, "contactId" | "note" | "dueDate">) => void;
  toggleFollowUp: (id: string) => void;
  deleteFollowUp: (id: string) => void;
  sendReply: (conversationId: string, body: string) => boolean;
  markConversationRead: (conversationId: string) => void;
  assignConversation: (conversationId: string, assignee: string | null) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  updateConnection: (patch: Partial<ConnectionState>) => void;
  resetDemo: () => void;
  recordAudit: (action: string, detail: string) => void;
};

const StoreContext = React.createContext<StoreValue | null>(null);

function readStored(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed || !Array.isArray(parsed.contacts) || !Array.isArray(parsed.campaigns)) {
      return null;
    }
    return { ...createSeedData(), ...parsed, settings: { ...createSeedData().settings, ...parsed.settings } };
  } catch {
    return null;
  }
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setDataState] = React.useState<AppData>(() => createSeedData());
  const [hydrated, setHydrated] = React.useState(false);
  const dataRef = React.useRef<AppData>(data);

  const setData = React.useCallback(
    (updater: AppData | ((current: AppData) => AppData)) => {
      const next =
        typeof updater === "function"
          ? (updater as (current: AppData) => AppData)(dataRef.current)
          : updater;
      dataRef.current = next;
      setDataState(next);
    },
    [],
  );

  React.useEffect(() => {
    const stored = readStored();
    if (stored) {
      dataRef.current = stored;
      setDataState(stored);
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage may be full or blocked; the app still works for this session.
    }
  }, [data, hydrated]);

  const todayUsage = React.useMemo(
    () => getUsage(data.usage, data.settings.timezone, data.settings.dailyLimit),
    [data.usage, data.settings.timezone, data.settings.dailyLimit],
  );

  const audit = React.useCallback(
    (action: string, detail: string) => ({
      id: uid("aud"),
      action,
      detail,
      createdAt: new Date().toISOString(),
    }),
    [],
  );

  const reserve = React.useCallback(
    (count: number): { granted: number; day: string } => {
      const { timezone, dailyLimit } = dataRef.current.settings;
      const day = dayKey(new Date(), timezone);
      const usage = dataRef.current.usage;
      const record = usage.find((u) => u.day === day) ?? { day, sent: 0, reserved: 0 };
      const used = record.sent + record.reserved;
      const granted = Math.max(0, Math.min(count, dailyLimit - used));
      if (granted <= 0) return { granted: 0, day };
      const nextUsage = setUsage(usage, day, (current) => ({
        ...current,
        reserved: current.reserved + granted,
      }));
      setData((current) => ({ ...current, usage: nextUsage }));
      return { granted, day };
    },
    [setData],
  );

  const finalize = React.useCallback(
    (messageIds: string[], day: string, campaignId?: string) => {
      if (messageIds.length === 0) return;
      setData((current) => {
        const usage = setUsage(current.usage, day, (record) => ({
          ...record,
          reserved: Math.max(0, record.reserved - messageIds.length),
          sent: record.sent + messageIds.length,
        }));
        const messages = current.messages.map((message) =>
          messageIds.includes(message.id)
            ? {
                ...message,
                status: "sent" as MessageStatus,
                sentAt: new Date().toISOString(),
                providerId: `demo_${message.id}`,
              }
            : message,
        );
        return { ...current, usage, messages };
      });

      window.setTimeout(() => {
        setData((current) => ({
          ...current,
          messages: current.messages.map((message) =>
            messageIds.includes(message.id) && message.status !== "failed"
              ? { ...message, status: "delivered" as MessageStatus }
              : message,
          ),
        }));
      }, 1500);

      window.setTimeout(() => {
        setData((current) => ({
          ...current,
          messages: current.messages.map((message) =>
            messageIds.includes(message.id) && message.status === "delivered"
              ? { ...message, status: "read" as MessageStatus }
              : message,
          ),
        }));
        if (campaignId) {
          setData((current) => {
            const campaign = current.campaigns.find((c) => c.id === campaignId);
            if (!campaign) return current;
            const pending = eligibleInGroup(current, campaign.groupId).filter(
              (contact) =>
                !current.messages.some(
                  (message) =>
                    message.campaignId === campaignId && message.contactId === contact.id,
                ),
            );
            if (pending.length > 0) return current;
            return {
              ...current,
              campaigns: current.campaigns.map((c) =>
                c.id === campaignId
                  ? {
                      ...c,
                      status: "completed",
                      completedAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    }
                  : c,
              ),
            };
          });
        }
      }, 4200);
    },
    [setData],
  );

  const value = React.useMemo<StoreValue>(() => {
    return {
      data,
      hydrated,
      todayUsage,
      addContacts: (contacts) => {
        let added = 0;
        let skipped = 0;
        setData((current) => {
          const existingPhones = new Set(current.contacts.map((c) => c.phone));
          const fresh = contacts.filter((c) => {
            if (existingPhones.has(c.phone)) {
              skipped += 1;
              return false;
            }
            existingPhones.add(c.phone);
            added += 1;
            return true;
          });
          return {
            ...current,
            contacts: [...fresh, ...current.contacts],
            auditLogs: [
              audit("Contacts imported", `${fresh.length} contacts added, ${contacts.length - fresh.length} skipped.`),
              ...current.auditLogs,
            ],
          };
        });
        return { added, skipped };
      },
      updateContact: (id, patch) =>
        setData((current) => ({
          ...current,
          contacts: current.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),
      deleteContacts: (ids) =>
        setData((current) => ({
          ...current,
          contacts: current.contacts.filter((c) => !ids.includes(c.id)),
          conversations: current.conversations.filter((c) => !ids.includes(c.contactId)),
          followUps: current.followUps.filter((f) => !ids.includes(f.contactId)),
          suppression: current.suppression.filter((s) => !ids.includes(s.contactId)),
          auditLogs: [audit("Contacts deleted", `${ids.length} contact(s) removed.`), ...current.auditLogs],
        })),
      addGroup: (input) => {
        const group: ContactGroup = {
          id: uid("grp"),
          ...input,
          createdAt: new Date().toISOString(),
        };
        setData((current) => ({ ...current, groups: [...current.groups, group] }));
        return group;
      },
      updateGroup: (id, patch) =>
        setData((current) => ({
          ...current,
          groups: current.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),
      deleteGroup: (id) =>
        setData((current) => ({
          ...current,
          groups: current.groups.filter((g) => g.id !== id),
          contacts: current.contacts.map((c) => ({
            ...c,
            groupIds: c.groupIds.filter((gid) => gid !== id),
          })),
        })),
      assignGroup: (contactIds, groupId) =>
        setData((current) => ({
          ...current,
          contacts: current.contacts.map((c) =>
            contactIds.includes(c.id) && !c.groupIds.includes(groupId)
              ? { ...c, groupIds: [...c.groupIds, groupId] }
              : c,
          ),
        })),
      unassignGroup: (contactIds, groupId) =>
        setData((current) => ({
          ...current,
          contacts: current.contacts.map((c) =>
            contactIds.includes(c.id)
              ? { ...c, groupIds: c.groupIds.filter((g) => g !== groupId) }
              : c,
          ),
        })),
      addTemplate: (input) => {
        const template: MessageTemplate = {
          id: uid("tpl"),
          ...input,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setData((current) => ({ ...current, templates: [template, ...current.templates] }));
        return template;
      },
      updateTemplate: (id, patch) =>
        setData((current) => ({
          ...current,
          templates: current.templates.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t,
          ),
        })),
      deleteTemplate: (id) =>
        setData((current) => ({
          ...current,
          templates: current.templates.filter((t) => t.id !== id),
        })),
      duplicateTemplate: (id) =>
        setData((current) => {
          const template = current.templates.find((t) => t.id === id);
          if (!template) return current;
          const copy: MessageTemplate = {
            ...template,
            id: uid("tpl"),
            name: `${template.name} (copy)`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          return { ...current, templates: [copy, ...current.templates] };
        }),
      createCampaign: (input) => {
        const campaign: Campaign = {
          id: uid("cmp"),
          name: input.name,
          groupId: input.groupId,
          templateId: input.templateId,
          tone: input.tone,
          status: "draft",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          startedAt: null,
          completedAt: null,
          dailyLimit: dataRef.current.settings.dailyLimit,
        };
        setData((current) => ({ ...current, campaigns: [campaign, ...current.campaigns] }));
        return campaign;
      },
      updateCampaign: (id, patch) =>
        setData((current) => ({
          ...current,
          campaigns: current.campaigns.map((c) =>
            c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c,
          ),
        })),
      deleteCampaign: (id) =>
        setData((current) => ({
          ...current,
          campaigns: current.campaigns.filter((c) => c.id !== id),
          messages: current.messages.filter((m) => m.campaignId !== id),
        })),
      startCampaign: (id) => {
        const current = dataRef.current;
        const campaign = current.campaigns.find((c) => c.id === id);
        if (!campaign) return { sent: 0, remaining: todayUsage.remaining };
        if (campaign.status === "paused") {
          setData((d) => ({
            ...d,
            campaigns: d.campaigns.map((c) =>
              c.id === id ? { ...c, status: "running", updatedAt: new Date().toISOString() } : c,
            ),
          }));
        }
        const template = current.templates.find((t) => t.id === campaign.templateId);
        if (!template) {
          toast.error("Select a message template before starting this campaign.");
          return { sent: 0, remaining: todayUsage.remaining };
        }
        const already = new Set(
          current.messages.filter((m) => m.campaignId === id).map((m) => m.contactId),
        );
        const pending = eligibleInGroup(current, campaign.groupId).filter(
          (contact) => !already.has(contact.id),
        );
        if (pending.length === 0) {
          setData((d) => ({
            ...d,
            campaigns: d.campaigns.map((c) =>
              c.id === id
                ? { ...c, status: "completed", completedAt: new Date().toISOString() }
                : c,
            ),
          }));
          toast.info("No eligible contacts left — this campaign is complete.");
          return { sent: 0, remaining: todayUsage.remaining };
        }
        const { granted, day } = reserve(pending.length);
        if (granted === 0) {
          toast.error("Daily limit reached", {
            description: `You have used ${todayUsage.used}/${todayUsage.limit} messages today. Sending resumes after midnight (${current.settings.timezone}).`,
          });
          return { sent: 0, remaining: 0 };
        }
        const selected = pending.slice(0, granted);
        const messages: CampaignMessage[] = selected.map((contact) => ({
          id: uid("msg"),
          campaignId: id,
          contactId: contact.id,
          contactName: contact.name,
          phone: contact.phone,
          body: fillTemplate(template.body, contact),
          status: "queued",
          providerId: null,
          error: null,
          createdAt: new Date().toISOString(),
          sentAt: null,
        }));
        setData((d) => ({
          ...d,
          messages: [...messages, ...d.messages],
          campaigns: d.campaigns.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status: "running",
                  startedAt: c.startedAt ?? new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                }
              : c,
          ),
          auditLogs: [
            audit(
              "Campaign batch queued",
              `${granted} message(s) queued for "${campaign.name}" on ${day}.`,
            ),
            ...d.auditLogs,
          ],
        }));
        window.setTimeout(
          () => finalize(messages.map((m) => m.id), day, id),
          700,
        );
        return { sent: granted, remaining: Math.max(0, todayUsage.remaining - granted) };
      },
      pauseCampaign: (id) =>
        setData((current) => ({
          ...current,
          campaigns: current.campaigns.map((c) =>
            c.id === id ? { ...c, status: "paused", updatedAt: new Date().toISOString() } : c,
          ),
        })),
      resumeCampaign: (id) =>
        setData((current) => ({
          ...current,
          campaigns: current.campaigns.map((c) =>
            c.id === id ? { ...c, status: "running", updatedAt: new Date().toISOString() } : c,
          ),
        })),
      cancelCampaign: (id) =>
        setData((current) => ({
          ...current,
          campaigns: current.campaigns.map((c) =>
            c.id === id
              ? { ...c, status: "paused", updatedAt: new Date().toISOString() }
              : c,
          ),
          auditLogs: [audit("Campaign cancelled", `Campaign ${id} was paused and can be resumed.`), ...current.auditLogs],
        })),
      optOut: (contactId, reason) =>
        setData((current) => {
          const contact = current.contacts.find((c) => c.id === contactId);
          if (!contact) return current;
          if (current.suppression.some((s) => s.contactId === contactId)) return current;
          return {
            ...current,
            contacts: current.contacts.map((c) =>
              c.id === contactId ? { ...c, consentStatus: "denied" } : c,
            ),
            suppression: [
              {
                id: uid("sup"),
                contactId,
                phone: contact.phone,
                reason,
                createdAt: new Date().toISOString(),
              },
              ...current.suppression,
            ],
            auditLogs: [
              audit("Opt-out recorded", `${contact.businessName || contact.name} — ${reason}`),
              ...current.auditLogs,
            ],
          };
        }),
      optIn: (contactId) =>
        setData((current) => ({
          ...current,
          contacts: current.contacts.map((c) =>
            c.id === contactId
              ? { ...c, consentStatus: "granted", consentDate: new Date().toISOString() }
              : c,
          ),
          suppression: current.suppression.filter((s) => s.contactId !== contactId),
        })),
      addFollowUp: (input) =>
        setData((current) => ({
          ...current,
          followUps: [
            { id: uid("fu"), status: "open", createdAt: new Date().toISOString(), ...input },
            ...current.followUps,
          ],
        })),
      toggleFollowUp: (id) =>
        setData((current) => ({
          ...current,
          followUps: current.followUps.map((f) =>
            f.id === id ? { ...f, status: f.status === "open" ? "done" : "open" } : f,
          ),
        })),
      deleteFollowUp: (id) =>
        setData((current) => ({
          ...current,
          followUps: current.followUps.filter((f) => f.id !== id),
        })),
      sendReply: (conversationId, body) => {
        const { granted, day } = reserve(1);
        if (granted === 0) {
          toast.error("Daily limit reached", {
            description: "You cannot send more messages today. The quota resets at midnight in your configured timezone.",
          });
          return false;
        }
        const message: ChatMessage = {
          id: uid("chat"),
          direction: "outbound",
          body,
          status: "sent",
          createdAt: new Date().toISOString(),
        };
        setData((current) => ({
          ...current,
          conversations: current.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, message], updatedAt: new Date().toISOString() }
              : c,
          ),
        }));
        window.setTimeout(() => {
          setData((current) => {
            const usage = setUsage(current.usage, day, (record) => ({
              ...record,
              reserved: Math.max(0, record.reserved - 1),
              sent: record.sent + 1,
            }));
            return {
              ...current,
              usage,
              conversations: current.conversations.map((c) =>
                c.id === conversationId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === message.id ? { ...m, status: "delivered" as MessageStatus } : m,
                      ),
                    }
                  : c,
              ),
            };
          });
        }, 900);
        return true;
      },
      markConversationRead: (conversationId) =>
        setData((current) => ({
          ...current,
          conversations: current.conversations.map((c) =>
            c.id === conversationId ? { ...c, unread: 0 } : c,
          ),
        })),
      assignConversation: (conversationId, assignee) =>
        setData((current) => ({
          ...current,
          conversations: current.conversations.map((c) =>
            c.id === conversationId ? { ...c, assignedTo: assignee } : c,
          ),
        })),
      updateSettings: (patch) =>
        setData((current) => ({
          ...current,
          settings: { ...current.settings, ...patch },
          auditLogs: [audit("Settings updated", Object.keys(patch).join(", ")), ...current.auditLogs],
        })),
      updateConnection: (patch) =>
        setData((current) => ({
          ...current,
          connection: { ...current.connection, ...patch, lastCheckedAt: new Date().toISOString() },
        })),
      resetDemo: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        const seed = createSeedData();
        dataRef.current = seed;
        setDataState(seed);
        toast.success("Demo workspace reset");
      },
      recordAudit: (action, detail) =>
        setData((current) => ({
          ...current,
          auditLogs: [audit(action, detail), ...current.auditLogs],
        })),
    };
  }, [data, hydrated, todayUsage, setData, reserve, finalize, audit]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const context = React.useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside AppStoreProvider");
  return context;
}

import type {
  AppData,
  Campaign,
  CampaignMessage,
  ChatMessage,
  Contact,
  ContactGroup,
  Conversation,
  MessageStatus,
  MessageTemplate,
} from "@/lib/types";
import { dayKey } from "@/lib/quota";

const now = () => Date.now();
const iso = (ms: number) => new Date(ms).toISOString();
const daysAgo = (days: number, hour = 10, minute = 15) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const firstNames = [
  "Rohan", "Priya", "Amit", "Sneha", "Vikram", "Neha", "Arjun", "Kavya",
  "Sandeep", "Meera", "Rahul", "Anjali", "Karan", "Pooja", "Nikhil", "Divya",
  "Manish", "Ritu", "Sameer", "Ayesha", "Yash", "Shreya", "Tarun", "Isha",
  "Deepak", "Nandini", "Akash", "Preeti", "Varun", "Sonal", "Harsh", "Tanvi",
  "Ravi", "Simran", "Gaurav", "Ananya", "Mohit", "Swati", "Abhishek", "Payal",
  "Siddharth", "Rekha", "Vishal", "Komal", "Ajay", "Sakshi", "Rohit", "Pallavi",
];

const businesses = [
  "Shree Vijay Textiles", "Urban Threads Boutique", "Agarwal Electronics",
  "The Spice Route Cafe", "GreenLeaf Organics", "Bright Future Coaching",
  "Glow Beauty Studio", "Patel Auto Spares", "CloudNine Travels",
  "Mehta & Sons Jewellers", "FitZone Gym", "Royal Caterers",
  "Nova Digital Studio", "Sunrise Dental Clinic", "Krishna Furniture Mart",
  "Blue Ocean Aquarium", "Maple Interiors", "Sai Mobile Repairs",
  "Anand Dairy Farm", "Elite Real Estate", "Pixel Print House",
  "Shakti Hardware", "Little Stars Play School", "Saffron Indian Sweets",
  "TechFix Solutions", "Vasant Florist", "Metro Dry Cleaners",
  "Spice Garden Restaurant", "Apex Tutors", "Wonder Kids Toy Store",
  "Silver Line Logistics", "Punjab Dhaba", "Ozone Water Purifiers",
  "Craft Corner", "Bharat Book Depot", "Fresh Bakes Bakery",
  "Sunshine Solar", "Ganesh Sweets", "Ideal Home Appliances",
  "Lakeview Resorts", "Precision Dental Care", "Mint Fashion Store",
  "Techie Gadgets", "Heritage Handicrafts", "Swift Courier Service",
  "Lotus Yoga Studio", "Prime Motors", "Green Valley Nursery",
];

const cities = ["Indore", "Bhopal", "Surat", "Ahmedabad", "Pune", "Jaipur", "Nagpur", "Raipur"];
const categories = [
  "Retail", "Restaurant", "Healthcare", "Education", "Real Estate", "Services",
  "Manufacturing", "Beauty & Wellness", "E-commerce", "Hospitality",
];
const sources = ["Excel import", "Referral", "Website", "Google Maps", "Walk-in", "Instagram"];
const websiteStatuses: Contact["websiteStatus"][] = ["none", "outdated", "active", "unknown"];

const groupDefs: { id: string; name: string; description: string; color: string }[] = [
  { id: "grp_website", name: "Website Leads", description: "Businesses without a professional website", color: "#25d366" },
  { id: "grp_ecommerce", name: "E-commerce Prospects", description: "Retailers ready to sell online", color: "#128c7e" },
  { id: "grp_inventory", name: "Inventory Automation", description: "Businesses managing stock manually", color: "#2563eb" },
  { id: "grp_high_intent", name: "High Intent", description: "Warm leads that requested a callback", color: "#d97706" },
  { id: "grp_followup", name: "Follow-ups", description: "Previously contacted, awaiting response", color: "#7c3aed" },
  { id: "grp_cold", name: "Cold Outreach", description: "Low priority outreach list", color: "#64748b" },
];

const templates: MessageTemplate[] = [
  {
    id: "tpl_website",
    name: "Website Development — Intro",
    category: "Website Development",
    body:
      "Hi {{business_name}}! 👋\n\nGreetings from Arrise Digital — Partners in Progress.\n\nWe noticed {{business_name}} in {{city}} and would love to help you build a professional website that improves your online presence, generates enquiries, and makes it easy for customers to find you.\n\nWould you be open to a quick conversation this week?\n\nRegards,\nArrise Digital",
    createdAt: iso(daysAgo(40).getTime()),
    updatedAt: iso(daysAgo(12).getTime()),
  },
  {
    id: "tpl_redesign",
    name: "Business Website Redesign",
    category: "Website Redesign",
    body:
      "Hi {{contact_name}}, thanks for your time.\n\nA quick thought for {{business_name}} — a modern, mobile-friendly redesign can make a big difference to how customers perceive your business in {{city}}.\n\nAt Arrise Digital we handle design, hosting, and SEO basics end to end. Shall I share a few examples relevant to your industry?\n\nWarm regards,\nArrise Digital",
    createdAt: iso(daysAgo(38).getTime()),
    updatedAt: iso(daysAgo(9).getTime()),
  },
  {
    id: "tpl_ecommerce",
    name: "E-commerce Website",
    category: "E-commerce",
    body:
      "Hi {{contact_name}},\n\nIs {{business_name}} taking orders online yet? We help businesses in {{city}} launch online stores with payments, delivery tracking, and WhatsApp order updates.\n\nIf you would like, I can prepare a short plan based on your product range.\n\nRegards,\nArrise Digital",
    createdAt: iso(daysAgo(35).getTime()),
    updatedAt: iso(daysAgo(20).getTime()),
  },
  {
    id: "tpl_inventory",
    name: "Inventory Management Website",
    category: "Inventory Management",
    body:
      "Hi {{business_name}},\n\nManaging stock on registers or spreadsheets? Arrise Digital builds inventory management systems that track products, purchases, and sales in one dashboard.\n\nWould a 15-minute demo be useful for {{business_name}}?\n\nRegards,\nArrise Digital",
    createdAt: iso(daysAgo(30).getTime()),
    updatedAt: iso(daysAgo(6).getTime()),
  },
  {
    id: "tpl_customer",
    name: "Customer Management Website",
    category: "Customer Management",
    body:
      "Hi {{contact_name}},\n\nKeeping customer details scattered across WhatsApp and notebooks is common — and it costs businesses precious follow-ups.\n\nArrise Digital can set up a simple customer management website for {{business_name}} so your team never misses an enquiry.\n\nInterested in a quick look?\n\nRegards,\nArrise Digital",
    createdAt: iso(daysAgo(28).getTime()),
    updatedAt: iso(daysAgo(4).getTime()),
  },
  {
    id: "tpl_followup",
    name: "Polite Follow-up",
    category: "Follow-up",
    body:
      "Hi {{contact_name}}, just following up on my earlier message about a website for {{business_name}}.\n\nNo pressure at all — if the timing isn't right, I'm happy to reconnect later. If it is, I can share a few ideas specific to your business in {{city}}.\n\nRegards,\nArrise Digital",
    createdAt: iso(daysAgo(25).getTime()),
    updatedAt: iso(daysAgo(2).getTime()),
  },
];

function buildContacts(): Contact[] {
  return firstNames.map((first, index) => {
    const businessName = businesses[index % businesses.length];
    const city = cities[index % cities.length];
    const category = categories[index % categories.length];
    const consentRoll = index % 11;
    const consentStatus: Contact["consentStatus"] =
      consentRoll === 0 || consentRoll === 5 ? "unknown" : consentRoll === 7 ? "denied" : "granted";
    const groupIds: string[] = [];
    const websiteStatus = websiteStatuses[index % websiteStatuses.length];
    groupIds.push(websiteStatus === "none" ? "grp_website" : websiteStatus === "outdated" ? "grp_followup" : "grp_high_intent");
    if (category === "Retail" || category === "E-commerce") groupIds.push("grp_ecommerce");
    if (category === "Manufacturing" || category === "Services") groupIds.push("grp_inventory");
    if (index % 4 === 0) groupIds.push("grp_cold");
    return {
      id: `ct_${String(index + 1).padStart(3, "0")}`,
      name: `${first} ${["Sharma", "Verma", "Patel", "Gupta", "Jain", "Mehta", "Agarwal", "Singh", "Yadav", "Nair"][index % 10]}`,
      businessName,
      phone: `+9198${String(76000000 + index * 137311).slice(0, 8)}`,
      email: `contact${index + 1}@${businessName.toLowerCase().replace(/[^a-z]/g, "").slice(0, 14)}.in`,
      city,
      category,
      websiteStatus,
      websiteUrl: websiteStatus === "active" ? `https://${businessName.toLowerCase().replace(/[^a-z]/g, "")}.in` : "",
      source: sources[index % sources.length],
      notes: index % 5 === 0 ? "Spoke briefly at a local business meetup. Warm lead." : "",
      consentStatus,
      consentDate: consentStatus === "granted" ? iso(daysAgo(20 + (index % 10)).getTime()) : null,
      tags: [
        websiteStatus === "none" ? "no-website" : websiteStatus,
        category.toLowerCase().replace(/\s+/g, "-"),
      ],
      groupIds: Array.from(new Set(groupIds)),
      createdAt: iso(daysAgo(21 + (index % 12), 9, (index * 7) % 60).getTime()),
    };
  });
}

function fill(template: string, contact: Contact): string {
  return template
    .replaceAll("{{business_name}}", contact.businessName)
    .replaceAll("{{contact_name}}", contact.name.split(" ")[0])
    .replaceAll("{{city}}", contact.city)
    .replaceAll("{{website_status}}", contact.websiteStatus === "none" ? "no website" : contact.websiteStatus)
    .replaceAll("{{company_name}}", "Arrise Digital");
}

type CampaignSpec = {
  id: string;
  name: string;
  groupId: string;
  templateId: string;
  daysAgo: number;
  count: number;
  tone: string;
};

const campaignSpecs: CampaignSpec[] = [
  { id: "cmp_001", name: "Website Redesign — Indore", groupId: "grp_website", templateId: "tpl_redesign", daysAgo: 27, count: 12, tone: "Professional" },
  { id: "cmp_002", name: "E-commerce Outreach — Surat", groupId: "grp_ecommerce", templateId: "tpl_ecommerce", daysAgo: 21, count: 18, tone: "Friendly" },
  { id: "cmp_003", name: "Inventory Systems — Bhopal", groupId: "grp_inventory", templateId: "tpl_inventory", daysAgo: 16, count: 15, tone: "Simple" },
  { id: "cmp_004", name: "Customer Portal — Ahmedabad", groupId: "grp_high_intent", templateId: "tpl_customer", daysAgo: 10, count: 20, tone: "Premium" },
  { id: "cmp_005", name: "Website Intro — Pune", groupId: "grp_website", templateId: "tpl_website", daysAgo: 5, count: 8, tone: "Friendly" },
  { id: "cmp_006", name: "Follow-up Wave — Nagpur", groupId: "grp_followup", templateId: "tpl_followup", daysAgo: 2, count: 14, tone: "Conversational" },
];

const statusFor = (index: number): MessageStatus => {
  const roll = index % 20;
  if (roll === 3) return "failed";
  if (roll % 2 === 0) return "read";
  if (roll % 3 === 0) return "delivered";
  return "sent";
};

export function createSeedData(): AppData {
  const contacts = buildContacts();
  const groups: ContactGroup[] = groupDefs.map((group, index) => ({
    ...group,
    createdAt: iso(daysAgo(45 - index).getTime()),
  }));

  const campaigns: Campaign[] = [];
  const messages: CampaignMessage[] = [];
  const conversations: Conversation[] = [];
  const usageMap = new Map<string, number>();

  campaignSpecs.forEach((spec, campaignIndex) => {
    const groupContacts = contacts.filter((c) => c.groupIds.includes(spec.groupId));
    const recipients = groupContacts.slice(0, spec.count);
    if (recipients.length === 0) return;
    const template = templates.find((t) => t.id === spec.templateId)!;
    const sentDate = daysAgo(spec.daysAgo, 10 + (campaignIndex % 4), 5);
    campaigns.push({
      id: spec.id,
      name: spec.name,
      groupId: spec.groupId,
      templateId: spec.templateId,
      status: "completed",
      createdAt: iso(daysAgo(spec.daysAgo + 1).getTime()),
      updatedAt: iso(sentDate.getTime()),
      startedAt: iso(sentDate.getTime()),
      completedAt: iso(sentDate.getTime() + 3600_000),
      tone: spec.tone,
      dailyLimit: 25,
    });
    recipients.forEach((contact, i) => {
      const status = statusFor(i + campaignIndex);
      const sentAt = new Date(sentDate.getTime() + i * 45_000);
      const key = dayKey(sentAt);
      usageMap.set(key, (usageMap.get(key) ?? 0) + 1);
      messages.push({
        id: `msg_${spec.id}_${i}`,
        campaignId: spec.id,
        contactId: contact.id,
        contactName: contact.name,
        phone: contact.phone,
        body: fill(template.body, contact),
        status: status === "failed" ? "failed" : status,
        providerId: `demo_${spec.id}_${i}`,
        error: status === "failed" ? "Demo provider: recipient unreachable" : null,
        createdAt: iso(sentAt.getTime()),
        sentAt: status === "failed" ? null : iso(sentAt.getTime()),
      });
    });
  });

  // Running campaign sent today — leaves room in the daily cap for a live demo.
  const runningSpec: CampaignSpec = {
    id: "cmp_007",
    name: "Website Development — Indore Wave 2",
    groupId: "grp_website",
    templateId: "tpl_website",
    daysAgo: 0,
    count: 9,
    tone: "Friendly",
  };
  const runningRecipients = contacts.filter((c) => c.groupIds.includes("grp_website")).slice(0, 9);
  const runningTemplate = templates.find((t) => t.id === runningSpec.templateId)!;
  campaigns.push({
    id: runningSpec.id,
    name: runningSpec.name,
    groupId: runningSpec.groupId,
    templateId: runningSpec.templateId,
    status: "running",
    createdAt: iso(daysAgo(1).getTime()),
    updatedAt: iso(now() - 20 * 60_000),
    startedAt: iso(now() - 2 * 3600_000),
    completedAt: null,
    tone: runningSpec.tone,
    dailyLimit: 25,
  });
  runningRecipients.forEach((contact, i) => {
    const sentAt = new Date(now() - (runningRecipients.length - i) * 9 * 60_000);
    const status = statusFor(i + 2);
    usageMap.set(dayKey(sentAt), (usageMap.get(dayKey(sentAt)) ?? 0) + 1);
    messages.push({
      id: `msg_${runningSpec.id}_${i}`,
      campaignId: runningSpec.id,
      contactId: contact.id,
      contactName: contact.name,
      phone: contact.phone,
      body: fill(runningTemplate.body, contact),
      status,
      providerId: `demo_${runningSpec.id}_${i}`,
      error: status === "failed" ? "Demo provider: recipient unreachable" : null,
      createdAt: iso(sentAt.getTime()),
      sentAt: status === "failed" ? null : iso(sentAt.getTime()),
    });
  });

  campaigns.push({
    id: "cmp_008",
    name: "Inventory Demo — Raipur (Draft)",
    groupId: "grp_inventory",
    templateId: "tpl_inventory",
    status: "draft",
    createdAt: iso(daysAgo(1, 16).getTime()),
    updatedAt: iso(daysAgo(1, 16).getTime()),
    startedAt: null,
    completedAt: null,
    tone: "Simple",
    dailyLimit: 25,
  });

  // Conversations seeded from the most engaged contacts.
  const convoContacts = contacts.slice(0, 8);
  convoContacts.forEach((contact, index) => {
    const sentDate = daysAgo(index + 1, 12, 20);
    const chat: ChatMessage[] = [
      {
        id: `chat_${contact.id}_1`,
        direction: "outbound",
        body: fill(templates[index % templates.length].body, contact),
        status: "read",
        createdAt: iso(sentDate.getTime()),
      },
    ];
    const replied = index % 3 !== 2;
    if (replied) {
      chat.push({
        id: `chat_${contact.id}_2`,
        direction: "inbound",
        body:
          index % 2 === 0
            ? "Hi, yes I'm interested. Can you share pricing and a few website examples?"
            : "Thanks for reaching out. Please send details, we can discuss next week.",
        status: "delivered",
        createdAt: iso(sentDate.getTime() + 25 * 60_000),
      });
    }
    conversations.push({
      id: `conv_${contact.id}`,
      contactId: contact.id,
      messages: chat,
      unread: replied && index % 2 === 0 ? 1 : 0,
      assignedTo: null,
      updatedAt: iso(sentDate.getTime() + 25 * 60_000),
    });
  });

  const usage = Array.from(usageMap.entries())
    .map(([day, sent]) => ({ day, sent, reserved: 0 }))
    .sort((a, b) => a.day.localeCompare(b.day));

  return {
    contacts,
    groups,
    templates,
    campaigns,
    messages,
    conversations,
    followUps: [
      { id: "fu_001", contactId: contacts[1].id, note: "Send pricing sheet for the e-commerce package.", dueDate: iso(now() + 86400_000), status: "open", createdAt: iso(now() - 3600_000) },
      { id: "fu_002", contactId: contacts[4].id, note: "Call back after 5 PM to discuss redesign.", dueDate: iso(now() + 2 * 86400_000), status: "open", createdAt: iso(now() - 7200_000) },
      { id: "fu_003", contactId: contacts[9].id, note: "Share inventory demo video.", dueDate: iso(now() + 3 * 86400_000), status: "open", createdAt: iso(now() - 10800_000) },
      { id: "fu_004", contactId: contacts[12].id, note: "Waiting on website content from client.", dueDate: iso(now() - 86400_000), status: "open", createdAt: iso(now() - 4 * 86400_000) },
      { id: "fu_005", contactId: contacts[15].id, note: "Intro call completed — proposal sent.", dueDate: iso(now() - 2 * 86400_000), status: "done", createdAt: iso(now() - 5 * 86400_000) },
    ],
    suppression: [
      { id: "sup_001", contactId: contacts[7].id, phone: contacts[7].phone, reason: "Replied STOP", createdAt: iso(daysAgo(6).getTime()) },
      { id: "sup_002", contactId: contacts[19].id, phone: contacts[19].phone, reason: "Manual opt-out", createdAt: iso(daysAgo(3).getTime()) },
      { id: "sup_003", contactId: contacts[31].id, phone: contacts[31].phone, reason: "Not interested", createdAt: iso(daysAgo(1).getTime()) },
    ],
    usage,
    auditLogs: [
      { id: "aud_001", action: "Seed data loaded", detail: "Demo workspace initialised with sample leads and campaigns.", createdAt: iso(daysAgo(27).getTime()) },
      { id: "aud_002", action: "Campaign completed", detail: "Website Redesign — Indore finished 12 recipients.", createdAt: iso(daysAgo(27).getTime()) },
      { id: "aud_003", action: "Daily limit reached", detail: "Customer Portal — Ahmedabad paused at 20/25 sends on its first day.", createdAt: iso(daysAgo(10).getTime()) },
      { id: "aud_004", action: "Opt-out recorded", detail: `${contacts[7].businessName} replied STOP and was suppressed.`, createdAt: iso(daysAgo(6).getTime()) },
    ],
    settings: {
      businessName: "Arrise Digital",
      senderName: "Arrise Digital",
      timezone: "Asia/Kolkata",
      dailyLimit: 25,
      defaultTone: "Friendly",
      defaultLength: "medium",
      provider: "demo",
      approvalRequired: true,
      aiModel: "gpt-4o-mini",
    },
    connection: {
      provider: "demo",
      status: "connected",
      displayName: "Demo Provider (safe sandbox)",
      phoneNumber: "—",
      capabilities: { send: true, deliveryStatus: true, inboundReplies: false, templates: true },
      lastCheckedAt: iso(now() - 5 * 60_000),
    },
  };
}

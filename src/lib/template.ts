import type { Contact } from "@/lib/types";

export const TEMPLATE_VARIABLES = [
  { token: "{{business_name}}", label: "Business name" },
  { token: "{{contact_name}}", label: "Contact name" },
  { token: "{{city}}", label: "City" },
  { token: "{{website_status}}", label: "Website status" },
  { token: "{{company_name}}", label: "Your company name" },
] as const;

export function fillTemplate(template: string, contact: Contact): string {
  const websiteLabel =
    contact.websiteStatus === "none"
      ? "no website"
      : contact.websiteStatus === "outdated"
        ? "an outdated website"
        : contact.websiteStatus === "active"
          ? "an existing website"
          : "a website";
  return template
    .replaceAll("{{business_name}}", contact.businessName || "your business")
    .replaceAll("{{contact_name}}", contact.name?.split(" ")[0] || "there")
    .replaceAll("{{city}}", contact.city || "your city")
    .replaceAll("{{website_status}}", websiteLabel)
    .replaceAll("{{company_name}}", "Arrise Digital");
}

export function detectUnknownVariables(body: string): string[] {
  const known = new Set(TEMPLATE_VARIABLES.map((v) => v.token));
  const matches = body.match(/\{\{[a-z_]+\}\}/gi) ?? [];
  return Array.from(new Set(matches.filter((m) => !known.has(m as never))));
}

import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const requestSchema = z.object({
  businessName: z.string().max(120).optional().default(""),
  contactName: z.string().max(120).optional().default(""),
  businessCategory: z.string().max(120).optional().default(""),
  city: z.string().max(120).optional().default(""),
  websiteStatus: z.string().max(60).optional().default("unknown"),
  servicesOffered: z.string().max(400).optional().default(""),
  tone: z.enum(["Professional", "Friendly", "Premium", "Simple", "Conversational"]).default("Friendly"),
  length: z.enum(["short", "medium", "long"]).default("medium"),
  companyName: z.string().max(120).optional().default("Arrise Digital"),
  variant: z.number().int().min(0).max(9).optional().default(0),
});

type RequestBody = z.infer<typeof requestSchema>;

const SYSTEM_PROMPT = `You are a senior copywriter for Arrise Digital, a web development agency ("Partners in Progress").
Write ONE WhatsApp outreach message to a business owner.

Rules:
- Use ONLY the details provided. Never invent facts, awards, clients, prices, or prior conversations.
- Do not claim you have already spoken to them.
- Keep it concise. Short: 2-3 sentences. Medium: 4-6 sentences. Long: 6-8 sentences.
- Match the requested tone exactly.
- Include a soft call to action and end with a sign-off from Arrise Digital.
- Optionally use one emoji at most. Do not use hashtags.
- Output only the message text, no preamble, no markdown fences.`;

function fallback(body: RequestBody): string {
  const greetingName = body.businessName || body.contactName || "there";
  const city = body.city ? ` in ${body.city}` : "";
  const category = body.businessCategory ? body.businessCategory.toLowerCase() : "business";

  const openers = [
    `Hi ${greetingName}!`,
    `Hello ${greetingName},`,
    `Hi ${greetingName}, greetings from Arrise Digital.`,
  ];
  const opener = openers[body.variant % openers.length];

  const valueByTone: Record<RequestBody["tone"], string> = {
    Professional:
      "We help businesses build professional websites that strengthen their online presence, generate enquiries, and streamline customer and inventory management.",
    Friendly:
      "We help businesses like yours get a professional website that looks great, brings in more enquiries, and makes day-to-day customer management easier.",
    Premium:
      "We craft high-quality digital experiences — websites designed to elevate your brand, attract qualified enquiries, and support smooth operations.",
    Simple:
      "We build simple, reliable websites that help customers find you online and make it easier to manage enquiries.",
    Conversational:
      "We build websites that help customers find you online, get in touch, and make managing enquiries a lot easier.",
  };

  const ctaByTone: Record<RequestBody["tone"], string> = {
    Professional: "Would you be open to a brief conversation about what could work for your business?",
    Friendly: "Would you like to explore a few website ideas for your business?",
    Premium: "May I share a short set of ideas tailored to your brand?",
    Simple: "Would you be interested in a quick chat to explore this?",
    Conversational: "Interested in exploring what a website could do for you?",
  };

  const websiteLine =
    body.websiteStatus === "outdated"
      ? "If your current website feels dated, a refresh can make a noticeable difference."
      : body.websiteStatus === "none"
        ? "If you don't have a website yet, this could be a strong next step."
        : "";

  const intro = `${opener}\n\nGreetings from ${body.companyName} — Partners in Progress.`;
  const core = `${valueByTone[body.tone]} This could be a good fit for a ${category}${city}.`;
  const extra = body.length === "short" ? "" : websiteLine;
  const services = body.servicesOffered
    ? `In particular, we can help with ${body.servicesOffered}.`
    : "";
  const cta = ctaByTone[body.tone];
  const signoff = `\n\nRegards,\n${body.companyName}`;

  const parts = [intro, core];
  if (extra) parts.push(extra);
  if (body.length === "long" && services) parts.push(services);
  if (body.length === "medium" && services) parts.push(services);
  parts.push(cta);
  return `${parts.join("\n\n")}${signoff}`;
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const body = parsed.data;
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      message: fallback(body),
      source: "demo",
      model: null,
    });
  }

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const userPrompt = [
    `Business name: ${body.businessName || "Not provided"}`,
    `Contact name: ${body.contactName || "Not provided"}`,
    `Business category: ${body.businessCategory || "Not provided"}`,
    `City: ${body.city || "Not provided"}`,
    `Website status: ${body.websiteStatus}`,
    `Services Arrise Digital can offer: ${body.servicesOffered || "Website development, redesign, e-commerce, inventory and customer management"}`,
    `Tone: ${body.tone}`,
    `Length: ${body.length}`,
    `Company: ${body.companyName}`,
  ].join("\n");

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        max_tokens: 400,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      const detail = await response.text();
      console.error("OpenAI error", response.status, detail.slice(0, 500));
      return NextResponse.json({
        message: fallback(body),
        source: "demo",
        model,
        warning: "OpenAI request failed — a safe template fallback was used.",
      });
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const message = data.choices?.[0]?.message?.content?.trim();
    if (!message) {
      return NextResponse.json({ message: fallback(body), source: "demo", model });
    }
    return NextResponse.json({ message, source: "openai", model });
  } catch (error) {
    console.error("OpenAI request error", error);
    return NextResponse.json({
      message: fallback(body),
      source: "demo",
      model,
      warning: "OpenAI was unreachable — a safe template fallback was used.",
    });
  }
}

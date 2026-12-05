import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    cloudApiConfigured: Boolean(
      process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN,
    ),
    webhookConfigured: Boolean(process.env.WHATSAPP_VERIFY_TOKEN),
    openAiConfigured: Boolean(process.env.OPENAI_API_KEY),
    supabaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    provider: process.env.WHATSAPP_PROVIDER || "demo",
    apiVersion: process.env.WHATSAPP_API_VERSION || "v21.0",
  });
}

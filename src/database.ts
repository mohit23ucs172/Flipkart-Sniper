// src/database.ts
import "dotenv/config";

import { createClient } from "@supabase/supabase-js";
import https from "https";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY!;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in environment");
}

// Fix for SSL certificate interception on corporate/college networks
const agent = new https.Agent({ rejectUnauthorized: false });

export const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: {
    fetch: (url, options = {}) =>
      fetch(url, { ...options, dispatcher: undefined } as RequestInit),
  },
});
// --- Type definitions matching the schema ---

export interface Snipe {
  id: string;
  product_url: string;
  affiliate_url: string;
  target_price: number;
  current_price: number | null;
  user_contact: string;
  contact_type: "email" | "whatsapp";
  is_active: boolean;
  created_at: string;
  triggered_at: string | null;
}

export async function insertSnipe(data: Omit<Snipe, "id" | "created_at" | "triggered_at">): Promise<Snipe> {
  const { data: row, error } = await db
    .from("snipes")
    .insert(data)
    .select()
    .single();

  if (error) throw new Error(`DB insert failed: ${error.message}`);
  return row as Snipe;
}

export async function getActiveSnipes(): Promise<Snipe[]> {
  const { data, error } = await db
    .from("snipes")
    .select("*")
    .eq("is_active", true);

  if (error) throw new Error(`DB fetch failed: ${error.message}`);
  return (data ?? []) as Snipe[];
}

export async function markTriggered(id: string, livePrice: number): Promise<void> {
  const { error } = await db
    .from("snipes")
    .update({
      is_active: false,
      current_price: livePrice,
      triggered_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(`DB update failed: ${error.message}`);
}
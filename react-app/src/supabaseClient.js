import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const isValidSupabaseUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = Boolean(
  supabaseUrl
  && isValidSupabaseUrl(supabaseUrl)
  && supabaseAnonKey
  && !supabaseAnonKey.includes("ضع_المفتاح_العام_هنا"),
);
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function isMissingSupabaseColumnError(error, column) {
  return error?.code === "42703"
    && typeof error.message === "string"
    && error.message.toLowerCase().includes(column.toLowerCase());
}

export function createRecordId() {
  return globalThis.crypto?.randomUUID?.()
    || "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
      const random = Math.floor(Math.random() * 16);
      return (character === "x" ? random : (random & 0x3) | 0x8).toString(16);
    });
}

export async function uploadLessonAsset(lessonId, fileName, dataUrl) {
  if (!supabase) throw new Error("إعداد Supabase غير مكتمل.");

  const blob = await fetch(dataUrl).then((response) => response.blob());
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
  const uniqueId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `${lessonId}/${uniqueId}-${safeName}`;
  const { error } = await supabase.storage
    .from("lesson-assets")
    .upload(path, blob, { contentType: blob.type || undefined, upsert: false });
  if (error) throw error;

  const { data } = supabase.storage.from("lesson-assets").getPublicUrl(path);
  return data.publicUrl;
}

import { useEffect, useState } from "react";
import {
  createRecordId,
  isMissingSupabaseColumnError,
  isSupabaseConfigured,
  supabase,
} from "./supabaseClient.js";

export const LESSON_MEDIA_KEY = "lesson_media";
export const LESSON_MEDIA_EVENT = "schoolweb:lesson-media-updated";
const MAX_LESSON_MEDIA_LENGTH = 2_500_000;

export function getLessonMediaKey(grade, subject, lessonId) {
  return `${grade}:${subject}:${lessonId}`;
}

export function readLessonMedia() {
  const stored = window.localStorage.getItem(LESSON_MEDIA_KEY);
  if (!stored) return {};

  const media = JSON.parse(stored);
  const isValid = media
    && typeof media === "object"
    && !Array.isArray(media)
    && Object.values(media).every((entry) => (
      entry
      && typeof entry === "object"
      && !Array.isArray(entry)
      && (entry.externalGameUrl === undefined || typeof entry.externalGameUrl === "string")
      && (entry.gameFileUrl === undefined || typeof entry.gameFileUrl === "string")
      && (entry.gameFileName === undefined || typeof entry.gameFileName === "string")
      && (entry.presentationUrl === undefined || typeof entry.presentationUrl === "string")
      && (entry.presentationFileName === undefined || typeof entry.presentationFileName === "string")
      && (entry.presentationMimeType === undefined || typeof entry.presentationMimeType === "string")
      && (entry.videoUrl === undefined || typeof entry.videoUrl === "string")
      && (entry.worksheetPdfUrl === undefined || typeof entry.worksheetPdfUrl === "string")
      && (entry.imageUrls === undefined
        || (Array.isArray(entry.imageUrls) && entry.imageUrls.every((url) => typeof url === "string")))
    ));

  if (!isValid) throw new Error("بيانات وسائط الدروس المحلية غير صالحة.");
  return media;
}

export function writeLessonMedia(media) {
  const serialized = JSON.stringify(media);
  if (serialized.length > MAX_LESSON_MEDIA_LENGTH) {
    throw new Error("امتلأت مساحة تخزين الوسائط المحلية. قلل حجم الملفات أو استخدم روابط خارجية.");
  }

  window.localStorage.setItem(LESSON_MEDIA_KEY, serialized);
  window.dispatchEvent(new Event(LESSON_MEDIA_EVENT));
}

export async function saveLessonMediaEntry(id, grade, subject, media) {
  if (!isSupabaseConfigured) {
    const storedMedia = readLessonMedia();
    if (media) storedMedia[id] = media;
    else delete storedMedia[id];
    writeLessonMedia(storedMedia);
    return;
  }

  const { data: mediaRows, error: readError } = await supabase
    .from("lessons")
    .select("id, lesson_data")
    .not("media", "is", null);
  if (readError) throw readError;

  const existingRow = mediaRows.find((row) => row.lesson_data?.media_key === id || row.id === id);
  let query;
  let row;
  if (media) {
    row = {
      grade: Number(grade),
      subject,
      title: id,
      external_game_url: media.externalGameUrl || null,
      game_file_url: media.gameFileUrl || null,
      presentation_url: media.presentationUrl || null,
      lesson_data: { media_key: id },
      media,
    };
    const save = (record) => existingRow
      ? supabase.from("lessons").update(record).eq("id", existingRow.id)
      : supabase.from("lessons").insert({ ...record, id: createRecordId() });
    query = save(row);
  } else if (existingRow) {
    query = supabase.from("lessons").delete().eq("id", existingRow.id);
  } else {
    return;
  }
  let { error } = await query;
  if (media && isMissingSupabaseColumnError(error, "presentation_url")) {
    const record = { ...row };
    delete record.presentation_url;
    const compatibleQuery = existingRow
      ? supabase.from("lessons").update(record).eq("id", existingRow.id)
      : supabase.from("lessons").insert({ ...record, id: createRecordId() });
    ({ error } = await compatibleQuery);
  }
  if (error) throw error;
  window.dispatchEvent(new Event(LESSON_MEDIA_EVENT));
}

async function loadLessonMedia() {
  if (!isSupabaseConfigured) return readLessonMedia();

  const { data, error } = await supabase.from("lessons").select("id, lesson_data, media, external_game_url, game_file_url");
  if (error) throw error;
  return Object.fromEntries(data
    .filter((row) => row.media)
    .map((row) => [row.lesson_data?.media_key || row.id, {
      ...row.media,
      externalGameUrl: row.external_game_url ?? row.media.externalGameUrl ?? "",
      gameFileUrl: row.game_file_url ?? row.media.gameFileUrl ?? "",
      presentationUrl: row.media.presentationUrl ?? "",
    }]));
}

export function useLessonMedia() {
  const [media, setMedia] = useState({});
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const nextMedia = await loadLessonMedia();
        if (!active) return;
        setMedia(nextMedia);
        setError("");
      } catch (readError) {
        if (!active) return;
        try {
          setMedia(readLessonMedia());
        } catch {
          setMedia({});
        }
        setError(readError instanceof Error
          ? readError.message
          : readError?.message || "تعذرت قراءة وسائط الدروس المحلية.");
      } finally {
        if (active) setLoaded(true);
      }
    }

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(LESSON_MEDIA_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener("storage", refresh);
      window.removeEventListener(LESSON_MEDIA_EVENT, refresh);
    };
  }, []);

  return { media, error, loaded };
}

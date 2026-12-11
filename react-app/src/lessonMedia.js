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
      && (entry.externalGameUrls === undefined
        || (Array.isArray(entry.externalGameUrls) && entry.externalGameUrls.every((url) => typeof url === "string")))
      && (entry.gameFileUrl === undefined || typeof entry.gameFileUrl === "string")
      && (entry.gameFileName === undefined || typeof entry.gameFileName === "string")
      && (entry.presentationUrl === undefined || typeof entry.presentationUrl === "string")
      && (entry.presentationUrls === undefined
        || (Array.isArray(entry.presentationUrls) && entry.presentationUrls.every((url) => typeof url === "string")))
      && (entry.presentationFileName === undefined || typeof entry.presentationFileName === "string")
      && (entry.presentationMimeType === undefined || typeof entry.presentationMimeType === "string")
      && (entry.presentationFileNames === undefined
        || (Array.isArray(entry.presentationFileNames) && entry.presentationFileNames.every((name) => typeof name === "string")))
      && (entry.presentationMimeTypes === undefined
        || (Array.isArray(entry.presentationMimeTypes) && entry.presentationMimeTypes.every((type) => typeof type === "string")))
      && (entry.videoUrl === undefined || typeof entry.videoUrl === "string")
      && (entry.videoUrls === undefined
        || (Array.isArray(entry.videoUrls) && entry.videoUrls.every((url) => typeof url === "string")))
      && (entry.worksheetPdfUrl === undefined || typeof entry.worksheetPdfUrl === "string")
      && (entry.worksheetUrls === undefined
        || (Array.isArray(entry.worksheetUrls) && entry.worksheetUrls.every((url) => typeof url === "string")))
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
      external_game_url: media.externalGameUrls?.[0] || media.externalGameUrl || null,
      external_game_urls: media.externalGameUrls || (media.externalGameUrl ? [media.externalGameUrl] : []),
      video_urls: media.videoUrls || [],
      worksheet_urls: media.worksheetUrls || [],
      image_urls: media.imageUrls || [],
      game_file_url: media.gameFileUrl || null,
      presentation_url: media.presentationUrl || null,
      presentation_urls: media.presentationUrls || (media.presentationUrl ? [media.presentationUrl] : []),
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
  if (media) {
    const compatibleRow = { ...row };
    const save = (record) => existingRow
      ? supabase.from("lessons").update(record).eq("id", existingRow.id)
      : supabase.from("lessons").insert({ ...record, id: createRecordId() });
    const optionalColumns = [
      "video_urls",
      "worksheet_urls",
      "external_game_urls",
      "image_urls",
      "presentation_url",
      "presentation_urls",
    ];
    while (error) {
      const missingColumn = optionalColumns.find((column) => isMissingSupabaseColumnError(error, column));
      if (!missingColumn) break;
      delete compatibleRow[missingColumn];
      ({ error } = await save(compatibleRow));
    }
  }
  if (error) throw error;
  window.dispatchEvent(new Event(LESSON_MEDIA_EVENT));
}

async function loadLessonMedia() {
  if (!isSupabaseConfigured) return readLessonMedia();

  const { data, error } = await supabase.from("lessons").select("*");
  if (error) throw error;
  return Object.fromEntries(data
    .filter((row) => row.media)
    .map((row) => [row.lesson_data?.media_key || row.id, {
      ...row.media,
      externalGameUrl: row.external_game_url ?? row.media.externalGameUrl ?? "",
      externalGameUrls: row.external_game_urls?.length
        ? row.external_game_urls
        : row.media.externalGameUrls ?? (row.external_game_url ? [row.external_game_url] : []),
      gameFileUrl: row.game_file_url ?? row.media.gameFileUrl ?? "",
      videoUrls: row.video_urls?.length ? row.video_urls : row.media.videoUrls ?? [],
      worksheetUrls: row.worksheet_urls?.length ? row.worksheet_urls : row.media.worksheetUrls ?? [],
      imageUrls: row.image_urls?.length ? row.image_urls : row.media.imageUrls ?? [],
      presentationUrl: row.presentation_url ?? row.media.presentationUrl ?? "",
      presentationUrls: row.presentation_urls?.length
        ? row.presentation_urls
        : row.media.presentationUrls?.length
          ? row.media.presentationUrls
          : (row.presentation_url ? [row.presentation_url] : []),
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

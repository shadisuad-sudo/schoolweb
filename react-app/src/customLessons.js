import { useEffect, useState } from "react";
import { isMissingSupabaseColumnError, isSupabaseConfigured, supabase } from "./supabaseClient.js";

export const CUSTOM_LESSONS_KEY = "custom_lessons";
export const CUSTOM_LESSONS_EVENT = "schoolweb:custom-lessons-updated";
export const MAX_CUSTOM_LESSONS_LENGTH = 2_500_000;

export function readCustomLessons() {
  const stored = window.localStorage.getItem(CUSTOM_LESSONS_KEY);
  if (!stored) return [];

  const lessons = JSON.parse(stored);
  if (!Array.isArray(lessons) || lessons.some((lesson) => (
    !lesson
    || typeof lesson.id !== "string"
    || !Number.isInteger(lesson.grade)
    || typeof lesson.subject !== "string"
    || typeof lesson.title !== "string"
    || typeof lesson.gameType !== "string"
    || !lesson.game
  ))) {
    throw new Error("بيانات الدروس المحلية غير صالحة. راجع تخزين المتصفح قبل المتابعة.");
  }
  return lessons;
}

export function writeCustomLessons(lessons) {
  const serialized = JSON.stringify(lessons);
  if (serialized.length > MAX_CUSTOM_LESSONS_LENGTH) {
    throw new Error("امتلأت مساحة الدروس المحلية. احذف بعض الملفات أو استخدم روابط خارجية للفيديو.");
  }

  window.localStorage.setItem(CUSTOM_LESSONS_KEY, serialized);
  window.dispatchEvent(new Event(CUSTOM_LESSONS_EVENT));
}

function lessonRow(lesson) {
  return {
    id: lesson.id,
    grade: lesson.grade,
    subject: lesson.subject,
    title: lesson.title,
    external_game_url: lesson.externalGameUrl || null,
    external_game_urls: lesson.externalGameUrls || (lesson.externalGameUrl ? [lesson.externalGameUrl] : []),
    video_urls: lesson.videoUrls || [],
    worksheet_urls: lesson.worksheetUrls || [],
    image_urls: lesson.imageUrls?.length
      ? lesson.imageUrls
      : (lesson.images || []).map((image) => image.url || image.dataUrl).filter(Boolean),
    game_file_url: lesson.gameFileUrl || null,
    presentation_url: lesson.presentationUrl || null,
    presentation_urls: lesson.presentationUrls?.length
      ? lesson.presentationUrls
      : (lesson.presentationUrl ? [lesson.presentationUrl] : []),
    lesson_data: lesson,
  };
}

export async function saveCustomLesson(lesson, isNew) {
  if (!isSupabaseConfigured) {
    const lessons = readCustomLessons();
    writeCustomLessons(isNew
      ? [lesson, ...lessons]
      : lessons.map((item) => (item.id === lesson.id ? lesson : item)));
    return;
  }

  const row = lessonRow(lesson);
  const compatibleRow = { ...row };
  const save = (record) => isNew
    ? supabase.from("lessons").insert(record)
    : supabase.from("lessons").update(record).eq("id", lesson.id);
  let { error } = await save(compatibleRow);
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
  if (error) throw error;
  window.dispatchEvent(new Event(CUSTOM_LESSONS_EVENT));
}

export async function removeCustomLesson(id) {
  if (!isSupabaseConfigured) {
    writeCustomLessons(readCustomLessons().filter((lesson) => lesson.id !== id));
    return;
  }

  const { error } = await supabase.from("lessons").delete().eq("id", id);
  if (error) throw error;
  window.dispatchEvent(new Event(CUSTOM_LESSONS_EVENT));
}

async function loadCustomLessons() {
  if (!isSupabaseConfigured) return readCustomLessons();

  const { data, error } = await supabase.from("lessons").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data
    .filter((row) => (
      row.lesson_data
      && typeof row.lesson_data === "object"
      && !row.lesson_data.media_key
    ))
    .map((row) => ({
      ...row.lesson_data,
      id: row.id,
      externalGameUrl: row.external_game_url ?? row.lesson_data.externalGameUrl ?? "",
      externalGameUrls: row.external_game_urls?.length
        ? row.external_game_urls
        : row.lesson_data.externalGameUrls ?? (row.external_game_url ? [row.external_game_url] : []),
      videoUrls: row.video_urls?.length ? row.video_urls : row.lesson_data.videoUrls ?? [],
      worksheetUrls: row.worksheet_urls?.length ? row.worksheet_urls : row.lesson_data.worksheetUrls ?? [],
      imageUrls: row.image_urls?.length ? row.image_urls : row.lesson_data.imageUrls ?? [],
      gameFileUrl: row.game_file_url ?? row.lesson_data.gameFileUrl ?? "",
      presentationUrl: row.presentation_url ?? row.lesson_data.presentationUrl ?? "",
      presentationUrls: row.presentation_urls?.length
        ? row.presentation_urls
        : row.lesson_data.presentationUrls?.length
          ? row.lesson_data.presentationUrls
          : (row.presentation_url ? [row.presentation_url] : []),
    }));
}

export function hasCustomLessonsFor(lessons, grade, subject) {
  return lessons.some((lesson) => lesson.grade === Number(grade) && lesson.subject === subject);
}

export function useCustomLessons() {
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const nextLessons = await loadCustomLessons();
        if (!active) return;
        setLessons(nextLessons);
        setError("");
      } catch (readError) {
        if (!active) return;
        try {
          setLessons(readCustomLessons());
        } catch {
          setLessons([]);
        }
        setError(readError instanceof Error
          ? readError.message
          : readError?.message || "تعذرت قراءة الدروس المحلية.");
      } finally {
        if (active) setLoaded(true);
      }
    }

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(CUSTOM_LESSONS_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener("storage", refresh);
      window.removeEventListener(CUSTOM_LESSONS_EVENT, refresh);
    };
  }, []);

  return { lessons, error, loaded };
}

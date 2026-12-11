import { useEffect, useState } from "react";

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

export function useLessonMedia() {
  const [media, setMedia] = useState({});
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setMedia(readLessonMedia());
        setError("");
      } catch (readError) {
        setError(readError instanceof Error ? readError.message : "تعذرت قراءة وسائط الدروس المحلية.");
      } finally {
        setLoaded(true);
      }
    }

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(LESSON_MEDIA_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(LESSON_MEDIA_EVENT, refresh);
    };
  }, []);

  return { media, error, loaded };
}

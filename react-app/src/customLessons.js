import { useEffect, useState } from "react";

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

export function hasCustomLessonsFor(lessons, grade, subject) {
  return lessons.some((lesson) => lesson.grade === Number(grade) && lesson.subject === subject);
}

export function useCustomLessons() {
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setLessons(readCustomLessons());
        setError("");
      } catch (readError) {
        setError(readError instanceof Error ? readError.message : "تعذرت قراءة الدروس المحلية.");
      } finally {
        setLoaded(true);
      }
    }

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(CUSTOM_LESSONS_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(CUSTOM_LESSONS_EVENT, refresh);
    };
  }, []);

  return { lessons, error, loaded };
}

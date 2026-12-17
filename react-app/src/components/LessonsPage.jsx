import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, Navigate, useParams } from "react-router-dom";
import grade1Cover from "../assets/grade-1-style.jpg";
import grade2Cover from "../assets/grade-2-style.jpg";
import grade3Cover from "../assets/grade-3-style.jpg";
import grade4Cover from "../assets/grade-4-style.jpg";
import "./LessonExperience.css";
const gradeOneMathLessonImages = import.meta.glob(
  "../assets/lessons/g1-math/*.png",
  { eager: true, import: "default" },
);
const gradeOneArabicLessonImages = import.meta.glob(
  "../assets/lessons/g1-arabic/*.png",
  { eager: true, import: "default" },
);
const gradeTwoMathLessonImages = import.meta.glob(
  "../assets/lessons/g2-math/*.jpg",
  { eager: true, import: "default" },
);
const gradeTwoArabicLessonImages = import.meta.glob(
  "../assets/lessons/g2-arabic/*.jpg",
  { eager: true, import: "default" },
);
const gradeThreeMathLessonImages = import.meta.glob(
  "../assets/lessons/g3-math/*.jpg",
  { eager: true, import: "default" },
);
const gradeThreeArabicLessonImages = import.meta.glob(
  "../assets/lessons/g3-arabic/*.jpg",
  { eager: true, import: "default" },
);
const gradeThreeScienceLessonImages = import.meta.glob(
  "../assets/lessons/g3-science/*.jpg",
  { eager: true, import: "default" },
);
const gradeFourMathLessonImages = import.meta.glob(
  "../assets/lessons/g4-math/*.jpg",
  { eager: true, import: "default" },
);
const gradeFourArabicLessonImages = import.meta.glob(
  "../assets/lessons/g4-arabic/*.jpg",
  { eager: true, import: "default" },
);
const gradeFourScienceLessonImages = import.meta.glob(
  "../assets/lessons/g4-science/*.jpg",
  { eager: true, import: "default" },
);
import {
  getAvailableGrades,
  getCurriculum,
  getGradeLabel,
  getSubjectLabel,
  getUnits,
  subjectOptions,
  gradeOptions,
} from "../curricula.js";
import { useCustomLessons } from "../customLessons.js";

function lessonPath(lessonId, grade, subject) {
  return `/lesson/${lessonId}?grade=${grade}&subject=${subject}`;
}

function LessonIcon({ subject, lesson, index }) {
  const isGeometry = /شكل|هندسة|مربع|مستطيل|مثلث|دائرة/.test(lesson.title);

  return (
    <span className={`lesson-icon lesson-icon-${subject}`} aria-hidden="true">
      <svg viewBox="0 0 48 48">
        {subject === "arabic" ? (
          <>
            <path d="M8 11q9-4 16 1 7-5 16-1v27q-9-4-16 1-7-5-16-1z" fill="#fff" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M24 13v25" stroke="currentColor" strokeWidth="2" />
            <text x="17" y="31" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor">ع</text>
          </>
        ) : subject === "science" ? (
          index % 2 === 0 ? (
            <>
              <path d="M24 38V19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M24 30C11 29 11 19 12 14c9 0 14 5 13 14zm0-7c1-10 8-14 15-13 0 9-5 14-15 16" fill="#b9dd91" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M14 39h21l-3 5H17z" fill="#ca9b6c" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </>
          ) : (
            <>
              <path d="M9 29q3-12 15-12t15 12v8H9z" fill="#f3c26c" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="18" cy="27" r="2" fill="currentColor" />
              <circle cx="30" cy="27" r="2" fill="currentColor" />
              <path d="M20 33q4 3 8 0M15 37v5m18-5v5M9 30l-5-3m39 3 1-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )
        ) : isGeometry ? (
          <>
            <circle cx="15" cy="16" r="8" fill="#fff" stroke="currentColor" strokeWidth="2.5" />
            <path d="m31 8 10 17H21z" fill="#f5c55e" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="10" y="29" width="17" height="13" rx="2" fill="#9fc9e3" stroke="currentColor" strokeWidth="2.5" />
          </>
        ) : (
          <>
            <circle cx="24" cy="24" r="18" fill="#fff" stroke="currentColor" strokeWidth="2.5" />
            <text x="24" y="31" textAnchor="middle" fontSize="20" fontWeight="900" fill="currentColor">{index + 1}</text>
          </>
        )}
      </svg>
    </span>
  );
}

function readCompletedLessonIds(key) {
  const stored = window.localStorage.getItem(key);
  if (!stored) return [];
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed) || parsed.some((lessonId) => typeof lessonId !== "string")) {
    throw new Error(`Invalid saved lesson progress for ${key}`);
  }
  return parsed;
}

const SEMESTERS = [
  { id: "first", title: "الفصل الأول", icon: "📘" },
  { id: "second", title: "الفصل الثاني", icon: "📗" },
];

const gradeCovers = {
  1: grade1Cover,
  2: grade2Cover,
  3: grade3Cover,
  4: grade4Cover,
};

export default function LessonsPage() {
  const { grade: gradeParam, subject } = useParams();
  const grade = Number(gradeParam);
  const supportedSubject = subjectOptions.some((option) => option.value === subject);
  const curriculum = supportedSubject ? getCurriculum(grade, subject) : undefined;
  const availableGrades = getAvailableGrades(subject);
  const fallbackGrade = availableGrades[0] || 1;
  const { lessons: customLessons, error: customError, loaded: customLessonsLoaded } = useCustomLessons();
  const staticUnits = curriculum ? getUnits(curriculum) : [];
  const matchingCustomLessons = customLessons
    .filter((lesson) => lesson.grade === grade && lesson.subject === subject)
    .map((lesson) => ({ ...lesson, unitTitle: "دروس مضافة", unitId: `custom-${grade}-${subject}` }));
  const localUnits = matchingCustomLessons.length > 0
    ? [{
      id: `custom-${grade}-${subject}`,
      title: "دروس مضافة من لوحة التحكم",
      semesterTitle: "محتوى محلي",
      lessons: matchingCustomLessons,
    }]
    : [];
  const curriculumKey = `${grade}-${subject}`;
  const progressKey = `learning-progress-${curriculumKey}`;
  const [semesterState, setSemesterState] = useState({ key: "", active: "first" });
  const activeSemester = semesterState.key === curriculumKey ? semesterState.active : "first";
  const semesterUnits = staticUnits.filter((unit) => unit.semester === activeSemester || unit.semester === "both");
  const units = [...localUnits, ...semesterUnits];
  const [unitState, setUnitState] = useState({ key: "", expanded: [] });
  const [progressState, setProgressState] = useState({ key: "", completed: [] });
  const expandedUnitIds = unitState.key === curriculumKey
    ? unitState.expanded
    : units.slice(0, 1).map((unit) => unit.id);
  const completedLessonIds = progressState.key === progressKey
    ? progressState.completed
    : readCompletedLessonIds(progressKey);

  useEffect(() => {
    document.title = `${getSubjectLabel(subject)} الصف ${getGradeLabel(grade)} | الوحدات والدروس`;
  }, [grade, subject]);

  if (!curriculum) {
    if (!customLessonsLoaded) {
      return <main className="lessons-shell" dir="rtl"><p className="admin-empty">جارٍ تحميل الدروس المحلية...</p></main>;
    }
    if (matchingCustomLessons.length === 0 && supportedSubject) {
      return <Navigate to={`/lessons/${fallbackGrade}/${subject}`} replace />;
    }
    if (matchingCustomLessons.length === 0) {
      const safeGrade = gradeOptions.some((option) => option.value === grade) ? grade : 1;
      return <Navigate to={`/lessons/${safeGrade}/math`} replace />;
    }
  }

  function toggleUnit(unitId) {
    const current = unitState.key === curriculumKey
      ? unitState.expanded
      : units.slice(0, 1).map((unit) => unit.id);
    const expanded = current.includes(unitId)
      ? current.filter((id) => id !== unitId)
      : [...current, unitId];
    setUnitState({ key: curriculumKey, expanded });
  }

  function selectSemester(semester) {
    if (semester === activeSemester) return;
    const nextUnits = [
      ...localUnits,
      ...staticUnits.filter((unit) => unit.semester === semester || unit.semester === "both"),
    ];
    setSemesterState({ key: curriculumKey, active: semester });
    setUnitState({
      key: curriculumKey,
      expanded: nextUnits.slice(0, 1).map((unit) => unit.id),
    });
  }

  function toggleCompleted(lessonId) {
    const completed = completedLessonIds.includes(lessonId)
      ? completedLessonIds.filter((id) => id !== lessonId)
      : [...completedLessonIds, lessonId];
    window.localStorage.setItem(progressKey, JSON.stringify(completed));
    setProgressState({ key: progressKey, completed });
  }

  return (
    <motion.main
      className="lessons-shell"
      dir="rtl"
      data-subject={subject}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <section className="lessons-intro">
        <p className="eyebrow">مسار التعلّم</p>
        <h1>الصف {getGradeLabel(grade)} · {getSubjectLabel(subject)}</h1>
        <p>استكشف الوحدات، وافتح درساً أو علّمه كمكتمل لتتابع تقدمك.</p>
        <div className="curriculum-summary">
          <span>{units.length} وحدات</span>
          <span>{units.reduce((count, unit) => count + unit.lessons.length, 0)} درساً</span>
        </div>
      </section>

      {customError && <p className="admin-feedback is-error" role="alert">{customError}</p>}

      <div className="semester-switcher" role="group" aria-label="اختر الفصل الدراسي">
        {SEMESTERS.map((semester) => {
          const count = staticUnits.filter((unit) => (
            unit.semester === semester.id || unit.semester === "both"
          )).length;
          const isActive = activeSemester === semester.id;
          return (
            <button
              type="button"
              className={`semester-button${isActive ? " is-active" : ""}`}
              key={semester.id}
              aria-pressed={isActive}
              onClick={() => selectSemester(semester.id)}
            >
              <span className="semester-icon" aria-hidden="true">{semester.icon}</span>
              <span className="semester-title">{semester.title}</span>
              <span className="semester-unit-count">{count} وحدات</span>
            </button>
          );
        })}
      </div>

      <div className="unit-list">
        {units.map((unit, index) => (
          <motion.section
            className="unit-card"
            key={unit.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: Math.min(index * 0.04, 0.2) }}
          >
            <motion.button
              type="button"
              className="unit-card-heading"
              aria-expanded={expandedUnitIds.includes(unit.id)}
              aria-controls={`unit-panel-${unit.id}`}
              onClick={() => toggleUnit(unit.id)}
              whileTap={{ scale: 0.995 }}
            >
              <span className="unit-number">{index + 1}</span>
              <span className="unit-heading-copy">
                {unit.semesterTitle && <p className="eyebrow">{unit.semesterTitle}</p>}
                <h2>{unit.title}</h2>
              </span>
              <span className="unit-lesson-count">{unit.lessons.length} دروس</span>
              <motion.span
                className="unit-toggle-icon"
                aria-hidden="true"
                animate={{ rotate: expandedUnitIds.includes(unit.id) ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                ⌄
              </motion.span>
            </motion.button>
            <AnimatePresence initial={false}>
              {expandedUnitIds.includes(unit.id) && (
                <motion.div
                  id={`unit-panel-${unit.id}`}
                  key="unit-content"
                  className="unit-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: "easeInOut" }}
                >
                  <ol className="lesson-link-list">
                    {unit.lessons.map((lesson, lessonIndex) => {
                      const completed = completedLessonIds.includes(lesson.id);
                      const progress = completed ? 100 : 0;
                      const lessonImage = grade === 1 && subject === "math"
                        ? gradeOneMathLessonImages[`../assets/lessons/g1-math/${lesson.id}.png`]
                        : grade === 1 && subject === "arabic"
                          ? gradeOneArabicLessonImages[`../assets/lessons/g1-arabic/${lesson.id}.png`]
                          : grade === 2 && subject === "math"
                            ? gradeTwoMathLessonImages[`../assets/lessons/g2-math/${lesson.id}.jpg`]
                            : grade === 2 && subject === "arabic"
                              ? gradeTwoArabicLessonImages[`../assets/lessons/g2-arabic/${lesson.id}.jpg`]
                              : grade === 3 && subject === "math"
                                ? gradeThreeMathLessonImages[`../assets/lessons/g3-math/${lesson.id}.jpg`]
                                : grade === 3 && subject === "arabic"
                                  ? gradeThreeArabicLessonImages[`../assets/lessons/g3-arabic/${lesson.id}.jpg`]
                                  : grade === 3 && subject === "science"
                                    ? gradeThreeScienceLessonImages[`../assets/lessons/g3-science/${lesson.id}.jpg`]
                                    : grade === 4 && subject === "math"
                                      ? gradeFourMathLessonImages[`../assets/lessons/g4-math/${lesson.id}.jpg`]
                                      : grade === 4 && subject === "arabic"
                                        ? gradeFourArabicLessonImages[`../assets/lessons/g4-arabic/${lesson.id}.jpg`]
                                        : grade === 4 && subject === "science"
                                          ? gradeFourScienceLessonImages[`../assets/lessons/g4-science/${lesson.id}.jpg`]
                                          : undefined;
                      return (
                        <li key={lesson.id} className={completed ? "is-completed" : ""}>
                          <div className="lesson-entry">
                            <Link className="lesson-entry-link" to={lessonPath(lesson.id, grade, subject)}>
                              <img
                                className="lesson-entry-image"
                                src={lessonImage || gradeCovers[grade] || grade1Cover}
                                alt=""
                                loading="lazy"
                              />
                              <span className="lesson-entry-shade" aria-hidden="true" />
                              <LessonIcon subject={subject} lesson={lesson} index={lessonIndex} />
                              <span className="lesson-entry-title">{lesson.title}</span>
                              <span className="lesson-start-action">
                                <span>ابدأ الدرس</span>
                                <svg viewBox="0 0 20 20" aria-hidden="true">
                                  <path d="M4 10h11m-4-4 4 4-4 4" />
                                </svg>
                              </span>
                            </Link>
                            <div className="lesson-progress-row">
                              <div className="lesson-progress-meter">
                                <span className="lesson-progress-label">التقدم</span>
                                <div
                                  className="lesson-progress-track"
                                  role="progressbar"
                                  aria-label={`تقدم درس ${lesson.title}`}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-valuenow={progress}
                                >
                                  <span style={{ width: `${progress}%` }} />
                                </div>
                                <span className="lesson-progress-value">{progress}%</span>
                              </div>
                              <button
                                type="button"
                                className="lesson-complete-toggle"
                                aria-label={completed ? `إلغاء إكمال ${lesson.title}` : `تحديد ${lesson.title} كمكتمل`}
                                aria-pressed={completed}
                                onClick={() => toggleCompleted(lesson.id)}
                              >
                                {completed ? "مكتمل ✓" : "إكمال"}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        ))}
      </div>
    </motion.main>
  );
}

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import GameEngine from "./GameEngine.jsx";
import WarmupSection from "./WarmupSection.jsx";
import {
  curriculaBySubject,
  getAvailableGrades,
  getCurriculum,
  getGradeLabel,
  getSubjectLabel,
  getUnits,
} from "../curricula.js";
const sections = [
  { id: "warmup", label: "التهيئة", icon: "🎬" },
  { id: "objectives", label: "الأهداف", icon: "🎯" },
  { id: "video", label: "الفيديو", icon: "📺" },
  { id: "game", label: "اللعبة", icon: "🎮" },
  { id: "assessment", label: "تحقق", icon: "🌟" },
  { id: "worksheet", label: "الورقة", icon: "📝" },
];
const arabicDigits = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
const normalize = (value) => String(value ?? "").replace(/[٠-٩]/g, (digit) => arabicDigits[digit]).trim();

function getLessons(curriculum) {
  return getUnits(curriculum).flatMap((unit) =>
    unit.lessons.map((lesson) => ({ ...lesson, unitTitle: unit.title, unitId: unit.id })),
  );
}

function AssessmentSection({ questions = [] }) {
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});

  if (!questions.length) {
    return <div className="content-card"><h2>لا يوجد تقييم إضافي لهذا الدرس</h2></div>;
  }

  return (
    <div className="assessment-list">
      {questions.map((question, index) => {
        const result = results[index];
        return (
          <form
            className="content-card assessment-card"
            key={`${question.question}-${index}`}
            onSubmit={(event) => {
              event.preventDefault();
              setResults((current) => ({ ...current, [index]: normalize(answers[index]) === normalize(question.correct) }));
            }}
          >
            <label htmlFor={`answer-${index}`}>{question.question}</label>
            <div className="assessment-entry">
              <input
                id={`answer-${index}`}
                value={answers[index] || ""}
                onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))}
                placeholder="اكتب إجابتك"
                autoComplete="off"
              />
              <button type="submit" className="primary-button">تحقق</button>
            </div>
            {result !== undefined && (
              <p className={result ? "assessment-result correct" : "assessment-result retry"} role="status">
                {result ? "إجابة صحيحة! أحسنت." : "حاول مرة أخرى."}
              </p>
            )}
          </form>
        );
      })}
    </div>
  );
}

function SectionContent({ active, lesson, subject }) {
  switch (active) {
    case "warmup":
      return <WarmupSection lesson={lesson} subject={subject} />;
    case "objectives":
      return (
        <div className="content-card">
          <p className="eyebrow">سنتعلم اليوم</p>
          <ul className="objective-list">
            {(lesson.objectives || []).map((objective, index) => (
              <motion.li key={`${objective}-${index}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}>
                <span aria-hidden="true">✓</span>{objective}
              </motion.li>
            ))}
          </ul>
        </div>
      );
    case "video":
      return (
        <div className="video-card">
          <div className="video-illustration" aria-hidden="true">📺</div>
          <div>
            <p className="eyebrow">محتوى مرئي</p>
            <h2>{lesson.video?.title || lesson.title}</h2>
            {lesson.video?.question && <p>{lesson.video.question}</p>}
            <span className="video-note">محتوى الفيديو غير متوفر لهذا الدرس حالياً.</span>
          </div>
        </div>
      );
    case "game":
      return <GameEngine lesson={lesson} subject={subject} />;
    case "assessment":
      return <AssessmentSection questions={lesson.assessment} />;
    case "worksheet":
      return (
        <div className="content-card worksheet-card">
          <span className="worksheet-icon" aria-hidden="true">✏️</span>
          <p className="eyebrow">نشاط بعد اللعب</p>
          <h2>{lesson.worksheet?.title || "ورقة عمل الدرس"}</h2>
          <p>جرّب حل النشاط على ورقة، ثم شارك إجابتك مع معلمك.</p>
          <button type="button" className="secondary-button" onClick={() => window.print()}>اطبع الصفحة</button>
        </div>
      );
    default:
      return null;
  }
}

export default function LessonViewer() {
  const { lessonId = "u1-l1" } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const subjectParam = searchParams.get("subject") || "math";
  const subject = Object.hasOwn(curriculaBySubject, subjectParam) ? subjectParam : "math";
  const gradeParam = Number(searchParams.get("grade") || "1");
  const availableGrades = getAvailableGrades(subject);
  const firstAvailableGrade = availableGrades[0];
  const grade = availableGrades.includes(gradeParam) ? gradeParam : firstAvailableGrade;
  const curriculum = getCurriculum(grade, subject);
  const subjectName = getSubjectLabel(subject);
  const [sectionState, setSectionState] = useState({ lessonKey: "", section: "warmup" });
  const units = useMemo(() => getUnits(curriculum), [curriculum]);
  const allLessons = useMemo(() => getLessons(curriculum), [curriculum]);
  const currentIndex = allLessons.findIndex((lesson) => lesson.id === lessonId);
  const lesson = allLessons[currentIndex >= 0 ? currentIndex : 0];
  const lessonKey = `${grade}-${subject}-${lesson.id}`;
  const unit = units.find((item) => item.id === lesson.unitId);
  const activeSection = sectionState.lessonKey === lessonKey ? sectionState.section : "warmup";
  const setActiveSection = (section) => setSectionState({ lessonKey, section });
  const lessonPath = (id, selectedGrade = grade, selectedSubject = subject) => {
    const subjectQuery = selectedSubject === "math" ? "" : `&subject=${selectedSubject}`;
    return `/lesson/${id}?grade=${selectedGrade}${subjectQuery}`;
  };
  useEffect(() => {
    document.title = `${subjectName} الصف ${getGradeLabel(grade)} | رحلة التعلّم`;
  }, [grade, subjectName]);

  useEffect(() => {
    if (lessonId !== lesson.id || gradeParam !== grade || subjectParam !== subject) {
      navigate(lessonPath(lesson.id), { replace: true });
    }
  }, [grade, gradeParam, lesson.id, lessonId, navigate, subject, subjectParam]);

  const changeLesson = (event) => navigate(lessonPath(event.target.value));
  const moveLesson = (offset) => {
    const next = allLessons[currentIndex + offset];
    if (next) navigate(lessonPath(next.id));
  };

  return (
    <main className="app-shell" dir="rtl">
      <div className="lesson-progress" aria-label={`الدرس ${currentIndex + 1} من ${allLessons.length}`}>
        <span style={{ width: `${((currentIndex + 1) / allLessons.length) * 100}%` }} />
      </div>

      <section className="lesson-heading">
        <div className="lesson-heading-top">
          <span className="unit-tag">{unit?.title || subjectName} · {currentIndex + 1}/{allLessons.length}</span>
          <select aria-label="اختر درساً" value={lesson.id} onChange={changeLesson}>
            {units.map((unitOption) => (
              <optgroup key={unitOption.id} label={unitOption.title}>
                {unitOption.lessons.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <h1>{lesson.title}</h1>
        {lesson.isPlaceholder && <p className="placeholder-notice">محتوى وأنشطة تجريبية مبنية على عناوين فهرس الكتاب.</p>}
      </section>

      <nav className="section-tabs" aria-label="أقسام الدرس">
        {sections.map((section) => (
          <button
            type="button"
            key={section.id}
            className={activeSection === section.id ? "section-tab is-active" : "section-tab"}
            aria-current={activeSection === section.id ? "page" : undefined}
            onClick={() => setActiveSection(section.id)}
          >
            <span aria-hidden="true">{section.icon}</span>
            <span>{section.label}</span>
          </button>
        ))}
      </nav>

      <div className="section-frame">
        <AnimatePresence mode="wait">
          <motion.section
            key={`${lessonKey}-${activeSection}`}
            className="active-section"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            aria-label={sections.find((section) => section.id === activeSection)?.label}
          >
            <SectionContent active={activeSection} lesson={lesson} subject={subject} />
          </motion.section>
        </AnimatePresence>
      </div>

      <footer className="lesson-footer">
        <button type="button" className="secondary-button" onClick={() => moveLesson(-1)} disabled={currentIndex <= 0}>السابق</button>
        <span>{lesson.title}</span>
        <button type="button" className="primary-button" onClick={() => moveLesson(1)} disabled={currentIndex >= allLessons.length - 1}>التالي</button>
      </footer>
    </main>
  );
}

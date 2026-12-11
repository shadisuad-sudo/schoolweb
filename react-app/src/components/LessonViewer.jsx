import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import gradeOneCurriculum from "../../../data/curriculum/g1-math.json";
import gradeThreeCurriculum from "../../../data/curriculum/g3-math.json";
import GameEngine from "./GameEngine.jsx";

const sections = [
  { id: "objectives", label: "الأهداف", icon: "🎯" },
  { id: "video", label: "التهيئة", icon: "🎬" },
  { id: "game", label: "اللعبة", icon: "🎮" },
  { id: "assessment", label: "تحقق", icon: "🌟" },
  { id: "worksheet", label: "الورقة", icon: "📝" },
];
const arabicDigits = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
const normalize = (value) => String(value ?? "").replace(/[٠-٩]/g, (digit) => arabicDigits[digit]).trim();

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

function SectionContent({ active, lesson }) {
  switch (active) {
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
            <p className="eyebrow">تهيئة الدرس</p>
            <h2>{lesson.video?.title || lesson.title}</h2>
            {lesson.video?.question && <p>{lesson.video.question}</p>}
            <span className="video-note">المحتوى المرئي التجريبي غير مرفق بعد.</span>
          </div>
        </div>
      );
    case "game":
      return <GameEngine lesson={lesson} />;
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
  const grade = searchParams.get("grade") === "3" ? "3" : "1";
  const curriculum = grade === "3" ? gradeThreeCurriculum : gradeOneCurriculum;
  const [sectionState, setSectionState] = useState({ lessonId: "u1-l1", section: "game" });
  const allLessons = useMemo(() => curriculum.units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unitTitle: unit.title, unitId: unit.id }))), [curriculum]);
  const currentIndex = allLessons.findIndex((lesson) => lesson.id === lessonId);
  const lesson = allLessons[currentIndex >= 0 ? currentIndex : 0];
  const unit = curriculum.units.find((item) => item.id === lesson.unitId);
  const activeSection = sectionState.lessonId === lesson.id ? sectionState.section : "game";
  const setActiveSection = (section) => setSectionState({ lessonId: lesson.id, section });
  const lessonPath = (id, selectedGrade = grade) => `/lesson/${id}${selectedGrade === "3" ? "?grade=3" : ""}`;

  useEffect(() => {
    document.title = `رياضيات الصف ${grade === "3" ? "الثالث" : "الأول"} | رحلة التعلّم`;
  }, [grade]);

  useEffect(() => {
    if (lessonId !== lesson.id) {
      navigate(`/lesson/${lesson.id}${grade === "3" ? "?grade=3" : ""}`, { replace: true });
    }
  }, [grade, lesson.id, lessonId, navigate]);

  const changeLesson = (event) => navigate(lessonPath(event.target.value));
  const moveLesson = (offset) => {
    const next = allLessons[currentIndex + offset];
    if (next) navigate(lessonPath(next.id));
  };

  return (
    <main className="app-shell" dir="rtl">
      <header className="topbar">
        <Link className="brand-mark" to={lessonPath("u1-l1")} aria-label="العودة لأول درس في الصف">🌱</Link>
        <div className="brand-copy">
          <span>رحلة التعلّم</span>
          <strong>رياضيات الصف {grade === "3" ? "الثالث" : "الأول"}</strong>
        </div>
        <Link
          className="grade-pill"
          to={lessonPath("u1-l1", grade === "3" ? "1" : "3")}
          aria-label={`التبديل إلى الصف ${grade === "3" ? "الأول" : "الثالث"}`}
        >
          الصف {grade === "3" ? "٣" : "١"} ↔
        </Link>
      </header>

      <div className="lesson-progress" aria-label={`الدرس ${currentIndex + 1} من ${allLessons.length}`}>
        <span style={{ width: `${((currentIndex + 1) / allLessons.length) * 100}%` }} />
      </div>

      <section className="lesson-heading">
        <div className="lesson-heading-top">
          <span className="unit-tag">{unit?.title || "رياضيات"} · {currentIndex + 1}/{allLessons.length}</span>
          <select aria-label="اختر درساً" value={lesson.id} onChange={changeLesson}>
            {curriculum.units.map((unitOption) => (
              <optgroup key={unitOption.id} label={unitOption.title}>
                {unitOption.lessons.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <h1>{lesson.title}</h1>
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
            key={`${lesson.id}-${activeSection}`}
            className="active-section"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            aria-label={sections.find((section) => section.id === activeSection)?.label}
          >
            <SectionContent active={activeSection} lesson={lesson} />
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

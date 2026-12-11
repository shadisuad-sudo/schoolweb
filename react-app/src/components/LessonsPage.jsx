import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  getAvailableGrades,
  getCurriculum,
  getGradeLabel,
  getSubjectLabel,
  getUnits,
  subjectOptions,
  gradeOptions,
} from "../curricula.js";

function lessonPath(lessonId, grade, subject) {
  return `/lesson/${lessonId}?grade=${grade}&subject=${subject}`;
}

export default function LessonsPage() {
  const { grade: gradeParam, subject } = useParams();
  const grade = Number(gradeParam);
  const supportedSubject = subjectOptions.some((option) => option.value === subject);
  const curriculum = supportedSubject ? getCurriculum(grade, subject) : undefined;
  const availableGrades = getAvailableGrades(subject);
  const fallbackGrade = availableGrades[0] || 1;

  useEffect(() => {
    if (curriculum) {
      document.title = `${getSubjectLabel(subject)} الصف ${getGradeLabel(grade)} | الوحدات والدروس`;
    }
  }, [curriculum, grade, subject]);

  if (!curriculum) {
    if (supportedSubject) {
      return <Navigate to={`/lessons/${fallbackGrade}/${subject}`} replace />;
    }
    const safeGrade = gradeOptions.some((option) => option.value === grade) ? grade : 1;
    return <Navigate to={`/lessons/${safeGrade}/math`} replace />;
  }

  const units = getUnits(curriculum);

  return (
    <main className="lessons-shell" dir="rtl">
      <section className="lessons-intro">
        <p className="eyebrow">مسار التعلّم</p>
        <h1>الصف {getGradeLabel(grade)} · {getSubjectLabel(subject)}</h1>
        <p>اختر وحدة ثم افتح الدرس الذي تريد البدء به.</p>
        <div className="curriculum-summary">
          <span>{units.length} وحدات</span>
          <span>{units.reduce((count, unit) => count + unit.lessons.length, 0)} درساً</span>
        </div>
      </section>

      <div className="unit-list">
        {units.map((unit, index) => (
          <section className="unit-card" key={unit.id}>
            <div className="unit-card-heading">
              <span className="unit-number">{index + 1}</span>
              <div>
                {unit.semesterTitle && <p className="eyebrow">{unit.semesterTitle}</p>}
                <h2>{unit.title}</h2>
              </div>
              <span className="unit-lesson-count">{unit.lessons.length} دروس</span>
            </div>
            <ol className="lesson-link-list">
              {unit.lessons.map((lesson, lessonIndex) => (
                <li key={lesson.id}>
                  <Link to={lessonPath(lesson.id, grade, subject)}>
                    <span className="lesson-link-number">{lessonIndex + 1}</span>
                    <span>{lesson.title}</span>
                    <span className="lesson-link-arrow" aria-hidden="true">←</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}

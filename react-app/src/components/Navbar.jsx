import { Link, useNavigate } from "react-router-dom";
import {
  getCurriculum,
  gradeOptions,
  subjectOptions,
} from "../curricula.js";
import { hasCustomLessonsFor } from "../customLessons.js";

export default function Navbar({ grade, subject, customLessons }) {
  const navigate = useNavigate();

  function changeGrade(event) {
    const nextGrade = Number(event.target.value);
    const hasAvailableLessons = getCurriculum(nextGrade, subject)
      || hasCustomLessonsFor(customLessons, nextGrade, subject);
    const nextSubject = hasAvailableLessons ? subject : "math";
    navigate(`/lessons/${nextGrade}/${nextSubject}`);
  }

  function changeSubject(event) {
    navigate(`/lessons/${grade}/${event.target.value}`);
  }

  return (
    <header className="site-header" dir="rtl">
      <div className="site-header-inner">
        <Link className="site-brand" to="/" aria-label="العودة إلى الرئيسية">
          <span className="site-brand-mark" aria-hidden="true">🫒</span>
          <span>رحلة التعلّم</span>
        </Link>
        <div className="nav-controls">
          <label className="nav-select">
            <span>الصف</span>
            <select aria-label="اختر الصف" value={grade} onChange={changeGrade}>
              {gradeOptions.map((option) => (
                <option key={option.value} value={option.value}>الصف {option.label}</option>
              ))}
            </select>
          </label>
          <label className="nav-select">
            <span>المادة</span>
            <select aria-label="اختر المادة" value={subject} onChange={changeSubject}>
              {subjectOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={!getCurriculum(grade, option.value) && !hasCustomLessonsFor(customLessons, grade, option.value)}
                >
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="nav-actions">
          <Link className="nav-home" to="/">الرئيسية</Link>
          <Link className="nav-admin" to="/admin">لوحة التحكم</Link>
        </div>
      </div>
    </header>
  );
}

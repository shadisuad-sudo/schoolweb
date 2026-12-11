import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurriculum, gradeOptions, subjectOptions } from "../curricula.js";
import Character from "./Character.jsx";

export default function HomePage() {
  const [grade, setGrade] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "الرئيسية | رحلة التعلّم";
  }, []);

  return (
    <main className="home-shell" dir="rtl">
      <section className="home-hero">
        <div className="home-illustration">
          <Character name="olive" mood="happy" compact />
        </div>
        <p className="eyebrow">أهلاً بك في رحلة التعلّم</p>
        <h1>ماذا تريد أن تتعلّم اليوم؟</h1>
        <p>اختر صفك ثم المادة لعرض الوحدات والدروس المتاحة.</p>
      </section>

      <section className="home-section" aria-labelledby="grade-heading">
        <div className="home-section-heading">
          <span>١</span>
          <h2 id="grade-heading">اختر الصف</h2>
        </div>
        <div className="grade-cards">
          {gradeOptions.map((option) => (
            <button
              type="button"
              key={option.value}
              className={`grade-card${grade === option.value ? " is-selected" : ""}`}
              aria-pressed={grade === option.value}
              onClick={() => setGrade(option.value)}
            >
              <span className="grade-card-number">{option.value}</span>
              <strong>الصف {option.label}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="subject-heading">
        <div className="home-section-heading">
          <span>٢</span>
          <h2 id="subject-heading">اختر المادة</h2>
        </div>
        <div className="subject-cards">
          {subjectOptions.map((option) => {
            const available = Boolean(getCurriculum(grade, option.value));
            const icons = { math: "🔢", arabic: "📚", science: "🔬" };
            return (
              <button
                type="button"
                key={option.value}
                className="subject-card"
                disabled={!available}
                onClick={() => navigate(`/lessons/${grade}/${option.value}`)}
              >
                <span aria-hidden="true">{icons[option.value]}</span>
                <strong>{option.label}</strong>
                <small>{available ? "عرض الوحدات والدروس" : "غير متاحة لهذا الصف حالياً"}</small>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

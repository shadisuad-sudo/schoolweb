import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getCurriculum, gradeOptions, subjectOptions } from "../curricula.js";
import { hasCustomLessonsFor, useCustomLessons } from "../customLessons.js";
import Character from "./Character.jsx";
import { GradeIllustration, SubjectIcon } from "./EducationIllustrations.jsx";

export default function HomePage() {
  const [grade, setGrade] = useState(1);
  const [selectionStep, setSelectionStep] = useState("grade");
  const { lessons: customLessons } = useCustomLessons();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "الرئيسية | رحلة التعلّم";
  }, []);

  return (
    <motion.main
      className="home-shell"
      dir="rtl"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <section className="home-hero">
        <div className="home-welcome">
          <div className="home-illustration">
            <Character name="olive" mood="happy" compact />
          </div>
          <p className="home-welcome-bubble">أهلاً بك! ماذا تريد أن تتعلم اليوم؟</p>
        </div>
        <p className="eyebrow">رحلة التعلّم الممتعة</p>
        <h1>مغامرة المعرفة تبدأ هنا!</h1>
        <p>اختر صفك ثم المادة لعرض الوحدات والدروس المتاحة.</p>
      </section>

      <section className="home-section" aria-labelledby="selection-heading">
        <div className="home-section-heading">
          <span>{selectionStep === "grade" ? "١" : "٢"}</span>
          <h2 id="selection-heading">
            {selectionStep === "grade"
              ? "اختر الصف"
              : `اختر المادة للصف ${gradeOptions.find((option) => option.value === grade)?.label}`}
          </h2>
          {selectionStep === "subject" && (
            <button
              type="button"
              className="home-change-grade"
              onClick={() => setSelectionStep("grade")}
            >
              تغيير الصف
            </button>
          )}
        </div>
        <motion.div
          key={selectionStep}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {selectionStep === "grade" ? (
            <div className="grade-cards">
              {gradeOptions.map((option) => (
                <motion.button
                  type="button"
                  key={option.value}
                  className={`grade-card grade-card-${option.value}`}
                  onClick={() => {
                    setGrade(option.value);
                    setSelectionStep("subject");
                  }}
                  whileHover={{ scale: 1.045, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                >
                  <GradeIllustration grade={option.value} />
                  <span className="grade-card-number">{option.value}</span>
                  <strong>الصف {option.label}</strong>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="subject-cards">
              {subjectOptions.map((option) => {
                const available = Boolean(getCurriculum(grade, option.value))
                  || hasCustomLessonsFor(customLessons, grade, option.value);
                return (
                  <motion.button
                    type="button"
                    key={option.value}
                    className={`subject-card subject-card-${option.value}`}
                    disabled={!available}
                    onClick={() => navigate(`/lessons/${grade}/${option.value}`)}
                    whileHover={available ? { scale: 1.035, y: -3 } : undefined}
                    whileTap={available ? { scale: 0.98 } : undefined}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  >
                    <SubjectIcon subject={option.value} />
                    <strong>{option.label}</strong>
                    <small>{available ? "عرض الوحدات والدروس" : "غير متاحة لهذا الصف حالياً"}</small>
                  </motion.button>
                );
              })}
            </div>
          )}
        </motion.div>
      </section>
    </motion.main>
  );
}

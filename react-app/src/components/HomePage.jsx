import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getCurriculum, gradeOptions, subjectOptions } from "../curricula.js";
import { hasCustomLessonsFor, useCustomLessons } from "../customLessons.js";
import homeSchoolyardScene from "../assets/home-schoolyard-scene.jpg";
import Character from "./Character.jsx";
import { GradeIllustration, SubjectIcon } from "./EducationIllustrations.jsx";

const teachers = [
  { name: "أ. بدية دراوشة" },
  { name: "أ. هبة النادي" },
  { name: "أ. أحمد أبو طبو" },
  { name: "أ. أحمد هويدي" },
];

function TeamCard({ name, featured = false, index = 0 }) {
  return (
    <motion.article
      className={`team-card${featured ? " is-featured" : ""}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      whileHover={{ scale: 1.05, y: -5 }}
    >
      {featured && (
        <span className="team-card-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" focusable="false">
            <path d="m24 3 6.2 12.6 13.9 2-10.1 9.8 2.4 13.8L24 34.7l-12.4 6.5L14 27.4 3.9 17.6l13.9-2z" fill="#e8b52d" stroke="#b68517" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        </span>
      )}
      <div className="team-card-copy">
        <h3>{name}</h3>
      </div>
    </motion.article>
  );
}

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
      <div className="home-sparkles" aria-hidden="true">
        <span>✦</span>
        <span>✧</span>
        <span>✦</span>
        <span>✧</span>
        <span>✦</span>
        <span>✧</span>
      </div>
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow">رحلة التعلّم الممتعة</p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
          >
            مغامرة المعرفة تبدأ هنا!
          </motion.h1>
          <p className="home-hero-description">اختر صفك ثم المادة لعرض الوحدات والدروس المتاحة.</p>
          <div className="home-welcome">
            <motion.div
              className="home-illustration"
              animate={{ rotate: [0, -5, 5, 0, -5, 5], scale: [1, 1.03, 1, 1.03, 1] }}
              transition={{ duration: 2.4, delay: 0.7, repeat: Infinity, repeatDelay: 2 }}
            >
              <Character name="olive" mood="happy" compact />
            </motion.div>
            <motion.p
              className="home-welcome-bubble"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.45 }}
            >
              أهلاً بك! ماذا تريد أن تتعلم اليوم؟
            </motion.p>
          </div>
        </div>
        <img className="home-hero-art" src={homeSchoolyardScene} alt="" draggable="false" />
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
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => {
                    setGrade(option.value);
                    setSelectionStep("subject");
                  }}
                  whileHover={{ scale: 1.05, y: -3, boxShadow: '0 10px 30px rgba(99, 102, 241, .3)', backgroundColor: 'rgba(99, 102, 241, .1)', borderColor: '#6366f1' }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22, delay: option.value * 0.06 }}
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
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => navigate(`/lessons/${grade}/${option.value}`)}
                    whileHover={available ? { scale: 1.05, y: -3, boxShadow: '0 10px 30px rgba(99, 102, 241, .3)', backgroundColor: 'rgba(99, 102, 241, .1)', borderColor: '#6366f1' } : undefined}
                    whileTap={available ? { scale: 0.98 } : undefined}
                    transition={{ type: "spring", stiffness: 320, damping: 22, delay: option.value === "math" ? 0 : 0.08 }}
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

      <motion.section
        className="home-section team-section"
        aria-labelledby="team-heading"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="home-section-heading">
          <span aria-hidden="true">٣</span>
          <h2 id="team-heading">فريق العمل</h2>
        </div>
        <TeamCard
          name="د. سعاد أحمد قريني"
          featured
        />
        <div className="team-grid">
          {teachers.map((teacher, index) => (
            <TeamCard key={teacher.name} {...teacher} index={index} />
          ))}
        </div>
      </motion.section>
    </motion.main>
  );
}

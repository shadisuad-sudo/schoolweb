import { useState } from "react";
import { motion } from "framer-motion";
import Character from "./Character.jsx";
import SuccessEffects from "./SuccessEffects.jsx";
import { getLessonCharacter } from "./lessonCharacter.js";

const normalize = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

function getWarmupData(lesson, subject) {
  return lesson.warmup || {
    type: "character_says",
    content: `هل لاحظت شيئاً عن «${lesson.title}» من قبل؟ هيا نكتشفه معاً!`,
    character: getLessonCharacter(subject, lesson),
    reward: "ظهرت نجمة صغيرة!",
  };
}

export default function WarmupSection({ lesson, subject }) {
  const warmup = getWarmupData(lesson, subject);
  const isQuestion = warmup.type === "question";
  const [answer, setAnswer] = useState(null);
  const [started, setStarted] = useState(false);
  const answered = isQuestion && answer !== null;
  const isCorrect = answered && normalize(answer) === normalize(warmup.correct);
  const hasStarted = isQuestion ? answered : started;
  const mood = !hasStarted ? "normal" : isCorrect || !isQuestion ? "happy" : "thinking";
  const feedback = !hasStarted
    ? ""
    : isQuestion
      ? isCorrect
        ? `أحسنت! ${warmup.reward || "هيا نبدأ الدرس."}`
        : `إجابة جميلة، سنتعلم هذا معاً! ${warmup.reward || ""}`
      : `هيا بنا نبدأ الدرس! ${warmup.reward || ""}`;

  return (
    <section className="warmup-card" aria-labelledby="warmup-title">
      <div className="warmup-dialog">
        <Character name={warmup.character || getLessonCharacter(subject, lesson)} mood={mood} />
        <div className="warmup-speech-bubble">
          <p className="eyebrow">لحظة اكتشاف</p>
          <p id="warmup-title">{warmup.content}</p>
        </div>
      </div>

      {isQuestion && warmup.choices?.length > 0 ? (
        <div className="warmup-choices" role="group" aria-label="أجب عن سؤال التهيئة">
          {warmup.choices.map((choice) => {
            const value = typeof choice === "string" ? choice : choice.value;
            const label = typeof choice === "string" ? choice : choice.label;
            return (
              <motion.button
                type="button"
                key={value}
                className={`warmup-choice${answer === value ? " is-selected" : ""}${answered && answer === value && isCorrect ? " is-correct" : ""}`}
                aria-pressed={answer === value}
                onClick={() => setAnswer(value)}
                whileTap={{ scale: 0.97 }}
              >
                {label}
              </motion.button>
            );
          })}
        </div>
      ) : (
        <button type="button" className="primary-button warmup-start" onClick={() => setStarted(true)} disabled={started}>
          هيا نبدأ
        </button>
      )}

      <p className={`warmup-feedback${isCorrect ? " is-correct" : ""}`} role="status" aria-live="polite">
        {feedback || (isQuestion ? "اختر إجابة، ثم نبدأ رحلة التعلم." : "استمع إلى الشخصية، ثم ابدأ الدرس.")}
      </p>
      <SuccessEffects key={String(answer ?? started)} showStar={hasStarted} />
    </section>
  );
}

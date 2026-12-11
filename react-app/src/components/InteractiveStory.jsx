import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Character from "./Character.jsx";
import SuccessEffects from "./SuccessEffects.jsx";
import { getLessonCharacter } from "./lessonCharacter.js";

export default function InteractiveStory({ lesson, subject = lesson.subject }) {
  const { game } = lesson;
  const [sceneId, setSceneId] = useState(game.startSceneId);
  const [feedback, setFeedback] = useState("");
  const scene = game.scenes?.find((item) => item.id === sceneId);
  const needsRetry = /(خطأ|جرب|جرّب|حاول|هدر|إسراف|غير مناسب|طريقة أفضل|عُد.*اختر|عُد.*اختَر|لم يحصل|ما زالت.*تحتاج)/.test(feedback);
  const isPositive = Boolean(feedback && !needsRetry);
  const mood = scene?.isEnding || isPositive ? "happy" : needsRetry ? "thinking" : "normal";

  if (!scene) {
    return (
      <div className="game-card" role="alert">
        <h2>تعذّر فتح مشهد القصة</h2>
        <p>تحقق من بيانات مشاهد هذا الدرس.</p>
      </div>
    );
  }

  function choose(choice) {
    setFeedback(choice.feedback || "");
    setSceneId(choice.nextSceneId);
  }

  function restart() {
    setFeedback("");
    setSceneId(game.startSceneId);
  }

  return (
    <div className={`game-card story-card${isPositive || scene.isEnding ? " has-success" : ""}`}>
      <div className="game-header-row">
        <div className="game-heading">
          <span className="game-sparkle" aria-hidden="true">✦</span>
          <div>
            <h2>{game.title}</h2>
            <p>{game.prompt}</p>
          </div>
        </div>
        <Character name={getLessonCharacter(subject, lesson)} mood={mood} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={scene.id}
          className="story-scene"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
        >
          <div className="story-illustration" role="img" aria-label={scene.imageDescription || scene.title}>
            <span aria-hidden="true">{scene.illustration}</span>
          </div>
          <div className="story-copy">
            <h3>{scene.title}</h3>
            <p>{scene.text}</p>
          </div>

          {scene.question && <p className="story-question">{scene.question}</p>}

          {scene.choices?.length > 0 && (
            <div className="story-choices" role="group" aria-label="اختر ما يحدث">
              {scene.choices.map((choice, index) => (
                <motion.button
                  type="button"
                  key={choice.id}
                  className="story-choice"
                  onClick={() => choose(choice)}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="story-choice-number" aria-hidden="true">{index + 1}</span>
                  <span>{choice.label}</span>
                </motion.button>
              ))}
            </div>
          )}

          {scene.isEnding && (
            <motion.div
              className="story-reward"
              role="status"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <span aria-hidden="true">⭐</span>
              <strong>{scene.reward || "أحسنت!"}</strong>
              <button type="button" className="secondary-button" onClick={restart}>أعد القصة</button>
            </motion.div>
          )}
        </motion.article>
      </AnimatePresence>

      <p className="story-feedback" role="status" aria-live="polite">
        {feedback || "اختر تصرفاً لتتابع القصة."}
      </p>
      <SuccessEffects
        key={`${scene.id}-${feedback}`}
        showStar={isPositive || scene.isEnding}
        showConfetti={scene.isEnding}
      />
    </div>
  );
}

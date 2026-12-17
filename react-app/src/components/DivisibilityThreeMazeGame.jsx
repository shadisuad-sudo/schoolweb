import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import "./DivisibilityThreeMazeGame.css";

const stages = [
  {
    id: "village",
    place: "ساحة البلدة",
    prompt: "أي بوابة يمرّ منها عدد يقبل القسمة على ٣؟",
    options: [124, 123, 125],
  },
  {
    id: "olive-grove",
    place: "طريق الزيتون",
    prompt: "اجمعوا الأرقام، ثم اختاروا العدد المناسب.",
    options: [256, 257, 258],
  },
  {
    id: "old-gate",
    place: "البوابة الحجرية",
    prompt: "انتبهوا: قد يكون مجموع الأرقام أكبر من ٩.",
    options: [342, 343, 344],
  },
  {
    id: "city-square",
    place: "ساحة المدينة",
    prompt: "التحدي الأخير: افحصوا مجموع الأرقام الثلاثة.",
    options: [997, 999, 998],
  },
];

function arabicNumber(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function sumDigits(value) {
  return String(value).split("").reduce((sum, digit) => sum + Number(digit), 0);
}

function digitExpression(value) {
  return String(value)
    .split("")
    .map((digit) => arabicNumber(Number(digit)))
    .join(" + ");
}

export default function DivisibilityThreeMazeGame() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [stageIndex, setStageIndex] = useState(0);
  const [selectedGate, setSelectedGate] = useState(1);
  const [stageCleared, setStageCleared] = useState(false);
  const [wrongGate, setWrongGate] = useState(null);
  const [feedback, setFeedback] = useState({
    success: false,
    text: "افحصوا مجموع أرقام كل بوابة، ثم اختاروا الممر الصحيح.",
  });
  const stage = stages[stageIndex];
  const completedStages = phase === "won" ? stages.length : stageIndex + Number(stageCleared);

  function startJourney() {
    setStageIndex(0);
    setSelectedGate(1);
    setStageCleared(false);
    setWrongGate(null);
    setFeedback({ success: false, text: "اختاروا البوابة التي يقبل عددها القسمة على ٣." });
    setPhase("playing");
  }

  function moveSelection(direction) {
    if (phase !== "playing" || stageCleared) return;
    setSelectedGate((current) => Math.min(2, Math.max(0, current + direction)));
    setWrongGate(null);
  }

  function selectGate(index) {
    if (phase !== "playing" || stageCleared) return;
    setSelectedGate(index);
    setWrongGate(null);
  }

  function openSelectedGate() {
    if (phase !== "playing" || stageCleared) return;

    const number = stage.options[selectedGate];
    const sum = sumDigits(number);
    if (sum % 3 !== 0) {
      setWrongGate(selectedGate);
      setFeedback({
        success: false,
        text: `${digitExpression(number)} = ${arabicNumber(sum)}، وهذا المجموع لا يقبل القسمة على ٣. جرّبوا بوابة أخرى.`,
      });
      return;
    }

    setStageCleared(true);
    setWrongGate(null);
    setFeedback({
      success: true,
      text: `${digitExpression(number)} = ${arabicNumber(sum)}، و${arabicNumber(sum)} يقبل القسمة على ٣. أحسنتم!`,
    });
    if (stageIndex === stages.length - 1) setPhase("won");
  }

  function continueJourney() {
    setStageIndex((current) => current + 1);
    setSelectedGate(1);
    setStageCleared(false);
    setWrongGate(null);
    setFeedback({ success: false, text: "افحصوا مجموع أرقام البوابات الثلاث." });
  }

  function handleBoardKeyDown(event) {
    if (phase !== "playing" || stageCleared) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveSelection(1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveSelection(-1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openSelectedGate();
    }
  }

  return (
    <section className="div-three-game" aria-labelledby="div-three-title">
      <header className="div-three-heading">
        <div>
          <p className="div-three-kicker">لغز مسارات · فكروا قبل اختيار البوابة</p>
          <h2 id="div-three-title">متاهة بوابات الثلاثة</h2>
          <p>اجمعوا أرقام كل عدد لفتح البوابة الصحيحة.</p>
        </div>
        <span className="div-three-heading-mark" aria-hidden="true">🗝️</span>
      </header>

      <div className="div-three-rule">
        <span className="div-three-rule-icon" aria-hidden="true">٣</span>
        <div>
          <strong>قاعدة القسمة على ٣</strong>
          <p>إذا كان مجموع أرقام العدد يقبل القسمة على ٣، فالعدد يقبل القسمة على ٣.</p>
        </div>
        <span className="div-three-example"><bdi dir="ltr">١ + ٢ + ٣ = ٦</bdi></span>
      </div>

      {phase === "intro" && (
        <motion.div
          className="div-three-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="div-three-intro-path" aria-hidden="true">
            <span>🏘️</span><i /><span>🫒</span><i /><span>🗝️</span>
          </div>
          <div className="div-three-intro-copy">
            <p className="div-three-room-label">أربع محطات في رحلة واحدة</p>
            <h3>ساعدوا الدليل على عبور المتاهة</h3>
            <p>في كل محطة ثلاث بوابات. احسبوا مجموع الأرقام، اختاروا بوابة العدد الذي يقبل القسمة على ٣، ثم اعبروا. لا يوجد وقت محدد ولا خسارة عند الخطأ.</p>
            <button type="button" className="div-three-primary" onClick={startJourney}>
              ابدأوا الرحلة <span aria-hidden="true">←</span>
            </button>
          </div>
        </motion.div>
      )}

      {phase === "playing" && (
        <div className="div-three-play">
          <div className="div-three-progress-row">
            <span>{stage.place}</span>
            <span>المحطة {arabicNumber(stageIndex + 1)} من {arabicNumber(stages.length)}</span>
            <div
              className="div-three-progress-track"
              role="progressbar"
              aria-label="تقدم رحلة البوابات"
              aria-valuemin={0}
              aria-valuemax={stages.length}
              aria-valuenow={completedStages}
            >
              <span style={{ width: `${(completedStages / stages.length) * 100}%` }} />
            </div>
          </div>

          <motion.div
            key={stage.id}
            className="div-three-world"
            tabIndex={0}
            aria-label="اختاروا البوابة الصحيحة. استخدموا السهمين للتنقل، ثم Enter للعبور."
            onKeyDown={handleBoardKeyDown}
            initial={reduceMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
          >
            <p className="div-three-prompt">{stage.prompt}</p>
            <div className="div-three-gates" role="group" aria-label="بوابات الأعداد">
              {stage.options.map((number, index) => {
                const isSelected = selectedGate === index;
                const isWrong = wrongGate === index;
                return (
                  <motion.button
                    type="button"
                    className={`div-three-gate${isSelected ? " is-selected" : ""}${isWrong ? " is-wrong" : ""}${stageCleared && isSelected ? " is-open" : ""}`}
                    key={number}
                    onClick={() => selectGate(index)}
                    disabled={stageCleared}
                    aria-pressed={isSelected}
                    aria-label={`البوابة ${arabicNumber(index + 1)}، العدد ${arabicNumber(number)}${isSelected ? "، محددة" : ""}`}
                    whileHover={reduceMotion || stageCleared ? undefined : { y: -4 }}
                    whileTap={reduceMotion || stageCleared ? undefined : { scale: 0.97 }}
                  >
                    <span className="div-three-gate-stone" aria-hidden="true" />
                    {isSelected && <span className="div-three-guide" aria-hidden="true">🤖</span>}
                    <span className="div-three-gate-caption">بوابة {arabicNumber(index + 1)}</span>
                    <strong className="div-three-gate-number"><bdi dir="ltr">{arabicNumber(number)}</bdi></strong>
                    <span className="div-three-gate-handle" aria-hidden="true">◆</span>
                  </motion.button>
                );
              })}
            </div>
            {feedback.success && (
              <SuccessEffects
                key={`${stage.id}-success`}
                showStar
                showConfetti={phase === "won"}
              />
            )}
          </motion.div>

          <div className="div-three-controls">
            <button
              type="button"
              className="div-three-step-button"
              onClick={() => moveSelection(1)}
              disabled={stageCleared || selectedGate >= 2}
              aria-label="حرّك الاختيار إلى اليسار"
            >
              ◀
            </button>
            <span aria-live="polite">البوابة المختارة: {arabicNumber(selectedGate + 1)}</span>
            <button
              type="button"
              className="div-three-step-button"
              onClick={() => moveSelection(-1)}
              disabled={stageCleared || selectedGate <= 0}
              aria-label="حرّك الاختيار إلى اليمين"
            >
              ▶
            </button>
            {!stageCleared ? (
              <button type="button" className="div-three-primary" onClick={openSelectedGate}>
                اعبروا البوابة <span aria-hidden="true">↗</span>
              </button>
            ) : stageIndex < stages.length - 1 ? (
              <button type="button" className="div-three-primary" onClick={continueJourney}>
                إلى المحطة التالية <span aria-hidden="true">←</span>
              </button>
            ) : null}
          </div>

          <p className={`div-three-feedback${feedback.success ? " is-success" : feedback.text.includes("لا يقبل") ? " is-retry" : ""}`} role="status" aria-live="polite">
            <span aria-hidden="true">{feedback.success ? "✨" : "💡"}</span>
            {feedback.text}
          </p>
          <p className="div-three-controls-hint">اختاروا البوابة باللمس، أو تنقّلوا بالسهمين ثم اضغطوا Enter.</p>
        </div>
      )}

      {phase === "won" && (
        <motion.div
          className="div-three-finish"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          role="status"
          aria-live="polite"
        >
          <span className="div-three-finish-icon" aria-hidden="true">🏆</span>
          <p className="div-three-room-label">اكتملت الرحلة</p>
          <h3>فتحتم بوابات الثلاثة!</h3>
          <p>استخدمتم مجموع الأرقام لاكتشاف الأعداد التي تقبل القسمة على ٣. أحسنتم التفكير!</p>
          <button type="button" className="div-three-primary" onClick={startJourney}>
            أعيدوا المتاهة <span aria-hidden="true">↻</span>
          </button>
          <SuccessEffects showStar showConfetti />
        </motion.div>
      )}
    </section>
  );
}

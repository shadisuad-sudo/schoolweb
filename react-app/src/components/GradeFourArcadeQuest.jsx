import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import "./GradeFourArcadeQuest.css";

const INITIAL_LIVES = 5;

function normalizeAnswer(value) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  return String(value ?? "")
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[٬,]/g, "")
    .replace(/[٫]/g, ".")
    .replace(/\s+/g, "")
    .trim()
    .toLowerCase();
}

function createTasks(lesson, mission) {
  if (mission.challenge) return [mission.challenge];
  const game = lesson.game || {};
  const pairs = game.pairs || [];
  if (pairs.length) {
    const answers = [...new Set(pairs.map((pair) => pair.right))];
    return pairs.map((pair, index) => ({
      prompt: `${game.prompt || "اختر العنصر المناسب"} ${pair.left}`,
      options: [...answers.slice(index), ...answers.slice(0, index)],
      correct: pair.right,
      source: pair.left,
    }));
  }

  const questions = (lesson.assessment || []).filter((question) => question.correct !== undefined);
  if (questions.length) {
    return questions.map((question) => ({
      prompt: question.question || game.prompt || lesson.title,
      options: question.options || game.options || [],
      correct: question.correct,
    }));
  }

  if (game.correct !== undefined) {
    return [{
      prompt: game.equation || game.prompt || lesson.title,
      options: game.options || [],
      correct: game.correct,
    }];
  }

  return [];
}

export default function GradeFourArcadeQuest({ lesson, mission }) {
  const tasks = useMemo(() => createTasks(lesson, mission), [lesson, mission]);
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [feedback, setFeedback] = useState("");
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [instrumentPosition, setInstrumentPosition] = useState(50);
  const [sortedOptions, setSortedOptions] = useState([]);
  const [selectedConnection, setSelectedConnection] = useState("");
  const [observed, setObserved] = useState(false);

  const task = tasks[roundIndex];

  const answer = useCallback((value) => {
    const currentTask = tasks[roundIndex];
    if (normalizeAnswer(value) !== normalizeAnswer(currentTask.correct)) {
      setLives((current) => Math.max(0, current - 1));
      if (lives <= 1) setPhase("lost");
      setFeedback("لم يكتمل التحدي بعد؛ افحصوا الدليل وحاولوا خياراً آخر.");
      return;
    }

    setScore((current) => current + 100);
    setSortedOptions([]);
    setSelectedConnection("");
    setObserved(false);
    if (roundIndex + 1 >= tasks.length) {
      setFeedback("اختيار صحيح! اكتملت كل محطات المهمة.");
      setPhase("won");
    } else {
      setRoundIndex((current) => current + 1);
      setSelectedRoute(0);
      setFeedback("أحسنتم! تقدّمتم إلى المحطة التالية.");
    }
  }, [lives, roundIndex, tasks]);

  useEffect(() => {
    if (phase !== "playing") return undefined;
    const timer = window.setInterval(() => {
      setTimeLeft((time) => {
        if (time <= 1) {
          window.clearInterval(timer);
          setPhase("lost");
          setFeedback("انتهى الوقت. راجع الفكرة ثم أعد المهمة.");
          return 0;
        }
        return time - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing" || !["route", "runner"].includes(mission.mode) || !task?.options?.length) {
      return undefined;
    }

    function handleRouteKeys(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.code === "ArrowRight" || event.code === "ArrowLeft") {
        event.preventDefault();
        setSelectedRoute((current) => (
          (current + (event.code === "ArrowRight" ? 1 : -1) + task.options.length) % task.options.length
        ));
      } else if (event.code === "Enter" || event.code === "Space") {
        event.preventDefault();
        answer(task.options[selectedRoute]);
      }
    }

    window.addEventListener("keydown", handleRouteKeys);
    return () => window.removeEventListener("keydown", handleRouteKeys);
  }, [answer, mission.mode, phase, selectedRoute, task]);

  function start() {
    setRoundIndex(0);
    setLives(INITIAL_LIVES);
    setScore(0);
    setTimeLeft(90);
    setFeedback("");
    setSelectedRoute(0);
    setInstrumentPosition(50);
    setSortedOptions([]);
    setSelectedConnection("");
    setObserved(false);
    setPhase("playing");
  }

  const options = task?.options || [];
  const sortIndex = options.findIndex((_, index) => !sortedOptions.includes(index));
  const dialIndex = options.length > 1
    ? Math.round((instrumentPosition / 100) * (options.length - 1))
    : 0;
  const progress = tasks.length ? Math.round((roundIndex / tasks.length) * 100) : 0;

  function sortOption(matchesTarget) {
    const option = options[sortIndex];
    if (option === undefined) return;
    const belongsInTarget = normalizeAnswer(option) === normalizeAnswer(task.correct);
    if (belongsInTarget !== matchesTarget) {
      setLives((current) => Math.max(0, current - 1));
      if (lives <= 1) setPhase("lost");
      setFeedback("هذه البطاقة تنتمي إلى الحاوية الأخرى. افحصوا المطلوب وحاولوا ثانية.");
      return;
    }

    const nextSortedOptions = [...sortedOptions, sortIndex];
    setSortedOptions(nextSortedOptions);
    if (nextSortedOptions.length === options.length) {
      answer(task.correct);
    } else {
      setFeedback("تصنيف صحيح! تابعوا فرز بقية البطاقات.");
    }
  }

  function dropPiece(event) {
    event.preventDefault();
    const piece = event.dataTransfer.getData("text/plain");
    if (piece) answer(piece);
  }

  return (
    <section className={`g4-quest g4-quest-${mission.mode}`} aria-labelledby={`g4-quest-title-${lesson.id}`}>
      <header className="g4-quest-header">
        <div>
          <p className="g4-quest-overline">{lesson.unitTitle || "مغامرة الصف الرابع"} · لعبة أركيد</p>
          <h2 id={`g4-quest-title-${lesson.id}`}>{mission.title}</h2>
          <p>{lesson.objectives?.[0] || lesson.title}</p>
        </div>
        <motion.span
          className="g4-quest-main-icon"
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -8, 0], rotate: [-3, 3, -3] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {mission.icon}
        </motion.span>
      </header>

      <div className="g4-quest-hud" aria-live="polite">
        <span><small>النقاط</small><strong>{score}</strong></span>
        <span><small>المحاولات</small><strong>{"❤️".repeat(lives)}</strong></span>
        <span><small>الوقت</small><strong>{timeLeft} ث</strong></span>
        <span><small>المهمة</small><strong>{`${Math.min(roundIndex + (phase === "won" ? 1 : 0), tasks.length)} / ${tasks.length}`}</strong></span>
      </div>

      <div className="g4-quest-progress" role="progressbar" aria-label="تقدم المهمة" aria-valuemin={0} aria-valuemax={100} aria-valuenow={phase === "won" ? 100 : progress}>
        <span style={{ width: `${phase === "won" ? 100 : progress}%` }} />
      </div>

      <div className={`g4-quest-world mode-${mission.mode}`} aria-label={mission.scene}>
        <div className="g4-quest-world-sky" aria-hidden="true">
          <span>{mission.icon}</span>
          <span>{mission.icon}</span>
          <span>{mission.icon}</span>
        </div>
        <div className="g4-quest-world-ground" aria-hidden="true" />
        <div className="g4-quest-traveler" aria-hidden="true">
          <motion.span
            key={`${roundIndex}-${phase}`}
            initial={reduceMotion ? false : { x: -18, y: 7 }}
            animate={{ x: 0, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            {mission.mode === "orbit" ? "🪐" : mission.mode === "simulate" ? "🔬" : "🧒"}
          </motion.span>
          <div className="g4-quest-checkpoints">
            {[0, 1, 2, 3].map((step) => <i className={step <= roundIndex ? "is-active" : ""} key={step} />)}
          </div>
        </div>
        <p className="g4-quest-scene-label">{mission.scene}</p>
        {mission.mode === "orbit" && (
          <div className="g4-quest-orbit-system" aria-hidden="true">
            <i /><i /><i /><b>{mission.icon}</b>
          </div>
        )}
        {["build", "assemble", "connect"].includes(mission.mode) && (
          <div className="g4-quest-build-stack" aria-hidden="true">
            {[0, 1, 2, 3].map((block) => <i key={block} style={{ "--block": block }} />)}
          </div>
        )}
        {["sort", "record"].includes(mission.mode) && (
          <div className="g4-quest-conveyor" aria-hidden="true"><i /><i /><i /></div>
        )}
        {["simulate", "operate", "compare"].includes(mission.mode) && (
          <div className="g4-quest-instrument" aria-hidden="true">
            <i style={{ transform: `rotate(${(instrumentPosition / 100) * 180 - 90}deg)` }} />
          </div>
        )}
      </div>

      {phase === "intro" && (
        <div className="g4-quest-panel">
          <p>{lesson.game?.prompt || lesson.title}</p>
          <button type="button" className="g4-quest-action" onClick={start}>ابدأ المهمة <span aria-hidden="true">▶</span></button>
        </div>
      )}

      {phase === "playing" && task && (
        <div className={`g4-quest-panel g4-quest-panel-${mission.mode}`}>
          <p className="g4-quest-question">{task.prompt}</p>
          {["build", "assemble"].includes(mission.mode) && (
            <div className="g4-quest-workbench" aria-label="لوحة تركيب القطع">
              <div className="g4-quest-workbench-target">
                <span aria-hidden="true">{mission.icon}</span>
                <strong>القطعة التالية</strong>
              </div>
              <div
                className="g4-quest-workbench-slots"
                role="group"
                onDragOver={(event) => event.preventDefault()}
                onDrop={dropPiece}
                aria-label="أفلت القطعة هنا أو اخترها بالضغط"
              >
                {[0, 1, 2, 3].map((slot) => (
                  <i className={slot < roundIndex ? "is-filled" : slot === roundIndex ? "is-current" : ""} key={slot}>
                    {slot < roundIndex ? "✓" : slot === roundIndex ? "⬇" : ""}
                  </i>
                ))}
              </div>
            </div>
          )}
          {mission.mode === "sequence" && (
            <div className="g4-quest-sequence-track" aria-label="خطوات المغامرة">
              {[0, 1, 2].map((step) => (
                <span className={step <= roundIndex ? "is-active" : ""} key={step}>
                  <i>{step + 1}</i>{["اكتشف", "اختر", "أنجز"][step]}
                </span>
              ))}
            </div>
          )}
          {mission.mode === "observe" && (
            <div className="g4-quest-observation" aria-hidden="true">
              <span>{mission.icon}</span>
              <i>⌕</i>
              <small>افحصوا المشهد قبل الاختيار</small>
            </div>
          )}
          {mission.mode === "observe" && !observed ? (
            <button type="button" className="g4-quest-observe-action" onClick={() => setObserved(true)}>
              <span aria-hidden="true">🔎</span>
              افحص المشهد واكتشف الدليل
            </button>
          ) : options.length ? (
            <>
              {["simulate", "operate", "compare", "move"].includes(mission.mode) && (
                <div className="g4-quest-control">
                  <label htmlFor={`quest-dial-${lesson.id}`}>
                    {mission.mode === "compare" ? "حرّك المؤشر إلى القيمة المناسبة" : "حرّك أداة التجربة"}
                  </label>
                  <input
                    id={`quest-dial-${lesson.id}`}
                    type="range"
                    min="0"
                    max="100"
                    step={options.length > 1 ? 100 / (options.length - 1) : 100}
                    value={instrumentPosition}
                    onChange={(event) => setInstrumentPosition(Number(event.target.value))}
                    aria-label="موضع أداة التجربة"
                  />
                  <strong className="g4-quest-dial-value">{options[dialIndex]}</strong>
                  <button type="button" className="g4-quest-action" onClick={() => answer(options[dialIndex])}>
                    ثبّت الاختيار <span aria-hidden="true">✓</span>
                  </button>
                </div>
              )}
              {["route", "runner"].includes(mission.mode) ? (
                <div className="g4-quest-route-board" role="group" aria-label="اختر بوابة المسار">
                  <div className="g4-quest-route-line" aria-hidden="true">
                    <motion.span animate={{ left: `${options.length < 2 ? 50 : (selectedRoute / (options.length - 1)) * 100}%` }}>🧒</motion.span>
                  </div>
                  <div className="g4-quest-route-gates">
                    {options.map((option, index) => (
                      <button
                        type="button"
                        className={`g4-quest-gate${selectedRoute === index ? " is-selected" : ""}`}
                        key={`${option}-${index}`}
                        aria-pressed={selectedRoute === index}
                        onFocus={() => setSelectedRoute(index)}
                        onClick={() => answer(option)}
                      >
                        <span aria-hidden="true">{["🚪", "🌉", "🏁"][index % 3]}</span>
                        <span>{option}</span>
                      </button>
                    ))}
                  </div>
                  <p className="g4-quest-hint">استخدموا الأسهم لاختيار البوابة ثم Enter، أو المسوا البوابة مباشرة.</p>
                </div>
              ) : ["sort", "record", "protect"].includes(mission.mode) ? (
                <div className="g4-quest-sort-game">
                  <p className="g4-quest-hint">صنّفوا كل بطاقة في الحاوية المناسبة للمطلوب.</p>
                  <div className="g4-quest-sort-card" aria-live="polite">
                    <span aria-hidden="true">{mission.icon}</span>
                    <strong>{options[sortIndex] || "اكتمل الفرز"}</strong>
                  </div>
                  <div className="g4-quest-sort-bins">
                    <button type="button" className="g4-quest-sort-bin is-target" onClick={() => sortOption(true)}>
                      <span aria-hidden="true">✅</span>
                      <span>{mission.mode === "protect" ? "آمن ومناسب" : "يناسب المطلوب"}</span>
                    </button>
                    <button type="button" className="g4-quest-sort-bin" onClick={() => sortOption(false)}>
                      <span aria-hidden="true">↩️</span>
                      <span>{mission.mode === "protect" ? "غير مناسب" : "لا يناسب المطلوب"}</span>
                    </button>
                  </div>
                </div>
              ) : ["simulate", "operate", "compare", "move"].includes(mission.mode) ? null : mission.mode === "connect" ? (
                <div className="g4-quest-connect-game">
                  <div className="g4-quest-connect-source">
                    <span aria-hidden="true">{mission.icon}</span>
                    <strong>{task.source || task.prompt}</strong>
                  </div>
                  <span className="g4-quest-connect-wire" aria-hidden="true">⟶</span>
                  <div className="g4-quest-connect-targets" role="group" aria-label="اختر الطرف المناسب للتوصيل">
                    {options.map((option, index) => (
                      <button
                        type="button"
                        className={selectedConnection === option ? "is-selected" : ""}
                        aria-pressed={selectedConnection === option}
                        key={`${option}-${index}`}
                        onClick={() => setSelectedConnection(option)}
                      >
                        {option}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="g4-quest-action"
                      onClick={() => answer(selectedConnection)}
                      disabled={!selectedConnection}
                    >
                      أوصل الطرفين <span aria-hidden="true">🔗</span>
                    </button>
                  </div>
                </div>
              ) : mission.mode === "orbit" ? (
                <div className="g4-quest-orbit-choice-board" role="group" aria-label="اختر الجرم المناسب">
                  <div className="g4-quest-orbit-choice-ring" aria-hidden="true"><span>☀️</span></div>
                  <div className="g4-quest-orbit-options">
                    {options.map((option, index) => (
                      <motion.button
                        type="button"
                        className="g4-quest-orbit-choice"
                        key={`${option}-${index}`}
                        whileHover={reduceMotion ? undefined : { scale: 1.06 }}
                        whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                        onClick={() => answer(option)}
                      >
                        <span aria-hidden="true">{["🌍", "🌙", "🪐"][index % 3]}</span>
                        <span>{option}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`g4-quest-choice-grid g4-quest-choice-grid-${mission.mode}`} role="group" aria-label="خيارات المهمة">
                  {options.map((option, index) => (
                <motion.button
                  type="button"
                  className={`g4-quest-choice${["build", "assemble"].includes(mission.mode) ? " is-piece" : ""}`}
                  key={`${option}-${index}`}
                  draggable={["build", "assemble"].includes(mission.mode)}
                  onDragStart={["build", "assemble"].includes(mission.mode)
                    ? (event) => event.dataTransfer.setData("text/plain", option)
                    : undefined}
                  whileHover={reduceMotion ? undefined : { y: -4 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  onClick={() => answer(option)}
                >
                  <span aria-hidden="true">{["🧩", "✨", "🎯"][index % 3]}</span>
                  <span>{option}</span>
                </motion.button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <form
              className="g4-quest-answer-form"
              onSubmit={(event) => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                answer(formData.get("answer") || "");
              }}
            >
              <label htmlFor={`quest-answer-${lesson.id}`}>أدخلوا الحل لإكمال المحطة</label>
              <input id={`quest-answer-${lesson.id}`} name="answer" autoComplete="off" />
              <button type="submit" className="g4-quest-action">تحقق <span aria-hidden="true">✓</span></button>
            </form>
          )}
          {feedback && <p className="g4-quest-feedback" role="status" aria-live="polite">{feedback}</p>}
        </div>
      )}

      {phase === "playing" && !task && (
        <p className="g4-quest-error" role="alert">لا تتوفر بيانات تحدٍ لهذا الدرس بعد.</p>
      )}

      {(phase === "won" || phase === "lost") && (
        <div className={`g4-quest-result${phase === "won" ? " is-won" : ""}`} role="status" aria-live="polite">
          <span aria-hidden="true">{phase === "won" ? "🏆" : "💡"}</span>
          <strong>{phase === "won" ? "أحسنت! نجحت المهمة." : "لنجرّب من جديد"}</strong>
          <p>{feedback}</p>
          <button type="button" className="g4-quest-action" onClick={start}>العب مرة أخرى <span aria-hidden="true">↻</span></button>
          {phase === "won" && <SuccessEffects showStar showConfetti />}
        </div>
      )}
    </section>
  );
}

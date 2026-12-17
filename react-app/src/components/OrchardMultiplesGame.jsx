import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import orchardImage from "../assets/lessons/g4-math/u7-l2-game-banner.svg";
import "./OrchardMultiplesGame.css";

const rounds = [
  {
    id: "harvest",
    type: "collect",
    eyebrow: "التحدي الأول · حصاد المحطات",
    title: "أضيئوا محطات الحصاد",
    prompt: "تصل عربة الحصاد كل ٦ أيام. اختاروا كل يوم يمثل مضاعفاً للعدد ٦.",
    options: [6, 12, 16, 18, 21, 24, 30, 32],
    correct: [6, 12, 18, 24, 30],
    hint: "عدّي قفزياً: ٦، ١٢، ١٨، ٢٤، ٣٠.",
    success: "رائع! أضأتم محطات الحصاد الصحيحة، والعربة جاهزة للانطلاق.",
    retry: "بعض الأيام لا تقع على مسار الستة. جرّبوا العدّ القفزي ثم اختاروا من جديد.",
  },
  {
    id: "repair",
    type: "missing",
    eyebrow: "التحدي الثاني · سجل النضج",
    title: "أكملوا يوم الحصاد المفقود",
    prompt: "ينضج التفاح في هذا الجزء كل ٨ أيام. ما العدد الذي يكمل التسلسل؟",
    sequence: [16, 24, null, 40, 48],
    options: [30, 32, 36],
    correct: 32,
    hint: "انتقلوا من ٢٤ إلى المحطة التالية بإضافة ٨.",
    success: "أحسنتم! ٣٢ هو المضاعف الذي يحافظ على انتظام سجل الحصاد.",
    retry: "راجعوا مقدار القفزة بين الأعداد؛ المسافة هنا تساوي ٨.",
  },
  {
    id: "delivery",
    type: "order",
    eyebrow: "التحدي الثالث · ترتيب صناديق السوق",
    title: "رتّبوا شحنة اليوم",
    prompt: "تُجهّز القافلة صناديقها بمضاعفات ٧. اضغطوا الأعداد من الأصغر إلى الأكبر.",
    options: [35, 14, 28, 7, 21],
    correct: [7, 14, 21, 28, 35],
    hint: "ابدؤوا بأول قفزة بعد الصفر، ثم أضيفوا ٧ كل مرة.",
    success: "وصلت الصناديق بالترتيب الصحيح. أنهيتم تحديات المضاعفات!",
    retry: "تأكدوا أن كل صندوق يأتي بعد السابق بمقدار ٧.",
  },
];

function arabicNumber(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function playApplauseSound(context) {
  const duration = 0.075;
  const sampleCount = Math.ceil(context.sampleRate * duration);
  const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < sampleCount; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }

  const startTime = context.currentTime;
  for (let index = 0; index < 26; index += 1) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const panner = typeof context.createStereoPanner === "function"
      ? context.createStereoPanner()
      : null;
    const onset = startTime + index * 0.027 + Math.random() * 0.035;
    const peak = 0.22 + Math.random() * 0.22;

    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100 + Math.random() * 1500, onset);
    filter.Q.setValueAtTime(0.8, onset);
    gain.gain.setValueAtTime(0.0001, onset);
    gain.gain.linearRampToValueAtTime(peak, onset + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, onset + duration);
    source.connect(filter);
    filter.connect(gain);

    if (panner) {
      panner.pan.setValueAtTime(Math.random() * 1.8 - 0.9, onset);
      gain.connect(panner);
      panner.connect(context.destination);
    } else {
      gain.connect(context.destination);
    }

    source.start(onset);
    source.stop(onset + duration);
  }

  [659.25, 783.99, 987.77].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const onset = startTime + index * 0.105;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, onset);
    gain.gain.setValueAtTime(0.0001, onset);
    gain.gain.exponentialRampToValueAtTime(0.12, onset + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, onset + 0.32);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(onset);
    oscillator.stop(onset + 0.33);
  });
}

function CelebrationBurst({ final = false }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  const symbols = ["✦", "🍃", "★", "🍎", "✧", "●", "✨", "🍃", "★", "🍎", "✦", "●", "✨", "🍃", "★", "✧", "🍎", "✦", "🍃", "★"];
  return (
    <div className={`orchard-celebration-burst${final ? " is-final" : ""}`} aria-hidden="true">
      {symbols.map((symbol, index) => {
        const left = (index * 43 + 8) % 94;
        const drift = ((index % 5) - 2) * 24;
        const rise = 75 + (index % 4) * 28;
        return (
          <motion.span
            className={`orchard-confetti-piece is-color-${index % 4}`}
            key={`${symbol}-${index}`}
            style={{ left: `${left}%`, top: final ? "72%" : "55%" }}
            initial={{ opacity: 0, scale: 0.25, x: 0, y: 0, rotate: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.25, 1, 0.65],
              x: drift,
              y: -rise,
              rotate: 180 + index * 29,
            }}
            transition={{
              duration: 2 + (index % 4) * 0.16,
              delay: (index % 6) * 0.025,
              ease: "easeOut",
            }}
          >
            {symbol}
          </motion.span>
        );
      })}
    </div>
  );
}

function NumberTile({ value, selected, onClick, disabled, label }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      className={`orchard-number-tile${selected ? " is-selected" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={label || arabicNumber(value)}
      whileHover={disabled || reduceMotion ? undefined : { y: -4, scale: 1.04 }}
      whileTap={disabled || reduceMotion ? undefined : { scale: 0.96 }}
    >
      <span className="orchard-tile-sparkle" aria-hidden="true">✦</span>
      <bdi dir="ltr">{arabicNumber(value)}</bdi>
    </motion.button>
  );
}

export default function OrchardMultiplesGame() {
  const reduceMotion = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [orderedNumbers, setOrderedNumbers] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [roundComplete, setRoundComplete] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundNotice, setSoundNotice] = useState("");
  const audioContextRef = useRef(null);

  const round = rounds[roundIndex];

  function celebrateWithSound() {
    if (!soundEnabled) return;
    if (typeof window.AudioContext !== "function") {
      setSoundNotice("الصوت غير متاح في هذا المتصفح، لكن يمكن متابعة اللعبة بالمؤثرات المرئية.");
      return;
    }

    let context = audioContextRef.current;
    try {
      if (!context || context.state === "closed") {
        context = new window.AudioContext();
        audioContextRef.current = context;
      }
    } catch {
      setSoundNotice("تعذر تفعيل صوت التصفيق؛ يمكن متابعة اللعبة بالمؤثرات المرئية.");
      return;
    }

    const play = () => {
      try {
        playApplauseSound(context);
        setSoundNotice("");
      } catch {
        setSoundNotice("تعذر تشغيل صوت التصفيق؛ يمكن متابعة اللعبة بالمؤثرات المرئية.");
      }
    };

    if (context.state === "suspended") {
      void context.resume().then(play).catch(() => {
        setSoundNotice("تعذر تشغيل صوت التصفيق؛ يمكن متابعة اللعبة بالمؤثرات المرئية.");
      });
    } else {
      play();
    }
  }

  function toggleNumber(value) {
    setSelectedNumbers((current) => (
      current.includes(value)
        ? current.filter((number) => number !== value)
        : [...current, value]
    ));
    setFeedback(null);
  }

  function toggleOrderNumber(value) {
    setOrderedNumbers((current) => (
      current.includes(value)
        ? current.filter((number) => number !== value)
        : [...current, value]
    ));
    setFeedback(null);
  }

  function checkAnswer() {
    let correct = false;
    if (round.type === "collect") {
      const actual = [...selectedNumbers].sort((a, b) => a - b);
      const expected = [...round.correct].sort((a, b) => a - b);
      correct = actual.length === expected.length
        && actual.every((number, index) => number === expected[index]);
    } else if (round.type === "missing") {
      correct = selectedAnswer === round.correct;
    } else {
      correct = orderedNumbers.length === round.correct.length
        && orderedNumbers.every((number, index) => number === round.correct[index]);
    }

    if (correct) {
      setRoundComplete(true);
      setFeedback({ success: true, text: round.success });
      celebrateWithSound();
    } else {
      setFeedback({ success: false, text: round.retry });
    }
  }

  function continueJourney() {
    if (roundIndex === rounds.length - 1) {
      setFinished(true);
      return;
    }
    setRoundIndex((current) => current + 1);
    setSelectedNumbers([]);
    setSelectedAnswer(null);
    setOrderedNumbers([]);
    setFeedback(null);
    setShowHint(false);
    setRoundComplete(false);
  }

  function restartJourney() {
    setStarted(false);
    setRoundIndex(0);
    setSelectedNumbers([]);
    setSelectedAnswer(null);
    setOrderedNumbers([]);
    setFeedback(null);
    setShowHint(false);
    setRoundComplete(false);
    setFinished(false);
  }

  const canCheck = round.type === "collect"
    ? selectedNumbers.length > 0
    : round.type === "missing"
      ? selectedAnswer !== null
      : orderedNumbers.length === round.options.length;
  const completedChallenges = roundIndex + Number(roundComplete);

  return (
    <section className="orchard-game" aria-labelledby="orchard-game-title">
      <header className="orchard-game-heading">
        <div>
          <p className="orchard-eyebrow"><span aria-hidden="true">✦</span> مغامرة رياضيات جديدة</p>
          <h2 id="orchard-game-title">سرّ بستان المضاعفات</h2>
          <p>رحلة تفاعلية لاكتشاف المضاعفات عبر حصاد ذكي وترتيب المحطات.</p>
        </div>
        <div className="orchard-heading-actions">
          <button
            type="button"
            className="orchard-sound-toggle"
            onClick={() => {
              setSoundEnabled((enabled) => !enabled);
              setSoundNotice("");
            }}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "كتم صوت التصفيق" : "تشغيل صوت التصفيق"}
          >
            <span aria-hidden="true">{soundEnabled ? "🔊" : "🔇"}</span>
            <span>{soundEnabled ? "الصوت يعمل" : "الصوت مكتوم"}</span>
          </button>
          <span className="orchard-title-mark" aria-hidden="true">🌿</span>
        </div>
      </header>

      <div className="orchard-scene">
        <img src={orchardImage} alt="بستان مثمر على تلال خضراء" />
        <div className="orchard-scene-shade" />
        <motion.span
          className="orchard-sun"
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -5, 0], scale: [1, 1.04, 1] }}
          transition={reduceMotion ? undefined : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          ☀️
        </motion.span>
        <span className="orchard-scene-label">موسم الحصاد <span aria-hidden="true">🍎</span></span>
        <span className="orchard-scene-caption">كل قفزة صحيحة تقرّبنا من السوق</span>
      </div>
      {soundNotice && <p className="orchard-sound-notice" role="status">{soundNotice}</p>}

      {!started ? (
        <section className="orchard-intro">
          <div className="orchard-intro-icon" aria-hidden="true">🧺</div>
          <div>
            <h3>هل أنتم مستعدون لفتح طريق الحصاد؟</h3>
            <p>اختاروا المحطات، أكملوا سجلّاً، ثم رتّبوا صناديق القافلة. لا توجد عقوبة عند المحاولة؛ فكّروا وجرّبوا براحتكم.</p>
          </div>
          <button type="button" className="orchard-primary-button" onClick={() => setStarted(true)}>
            هيا نبدأ <span aria-hidden="true">←</span>
          </button>
        </section>
      ) : finished ? (
        <motion.section
          className="orchard-finish"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          aria-live="polite"
        >
          <CelebrationBurst final />
          <div className="orchard-finish-stars" aria-hidden="true">✨ ⭐ ✨</div>
          <p className="orchard-eyebrow">تمّت الرحلة بنجاح</p>
          <h3>أنتم أبطال المضاعفات!</h3>
          <p>أنهيتم تحديات الحصاد وسجلّ النضج وترتيب الشحنة. كل محطة صحيحة بُنيت على العدّ القفزي.</p>
          <button type="button" className="orchard-primary-button" onClick={restartJourney}>
            أعيدوا الرحلة من البداية <span aria-hidden="true">↻</span>
          </button>
        </motion.section>
      ) : (
        <section className="orchard-play-area" aria-label="لعبة مضاعفات العدد">
          <div className="orchard-progress-row">
            <div className="orchard-progress-copy">
              <span>المحطة {arabicNumber(roundIndex + 1)} من {arabicNumber(rounds.length)}</span>
              <span aria-label={`${completedChallenges} من ${rounds.length} تحديات مكتملة`}>
                {"⭐".repeat(completedChallenges)}{"☆".repeat(rounds.length - completedChallenges)}
              </span>
            </div>
            <div
              className="orchard-progress-track"
              role="progressbar"
              aria-label="تقدم الرحلة"
              aria-valuemin={0}
              aria-valuemax={rounds.length}
              aria-valuenow={completedChallenges}
            >
              <span style={{ width: `${(completedChallenges / rounds.length) * 100}%` }} />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={round.id}
              className="orchard-challenge"
              initial={reduceMotion ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -18 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              {feedback?.success && <CelebrationBurst key={`${round.id}-celebration`} />}
              <div className="orchard-challenge-heading">
                <p className="orchard-eyebrow">{round.eyebrow}</p>
                <h3>{round.title}</h3>
                <p>{round.prompt}</p>
              </div>

              {round.type === "collect" && (
                <div className="orchard-choice-grid" role="group" aria-label="اختاروا أيام الحصاد">
                  {round.options.map((number) => (
                    <NumberTile
                      key={number}
                      value={number}
                      selected={selectedNumbers.includes(number)}
                      disabled={roundComplete}
                      onClick={() => toggleNumber(number)}
                      label={`اليوم ${arabicNumber(number)}${selectedNumbers.includes(number) ? "، محدد" : ""}`}
                    />
                  ))}
                </div>
              )}

              {round.type === "missing" && (
                <>
                  <div className="orchard-sequence" role="group" aria-label="تسلسل أيام الحصاد">
                    {round.sequence.map((number, index) => (
                      <span className={number === null ? "orchard-sequence-gap" : ""} key={`${number}-${index}`}>
                        {number === null
                          ? <span aria-label="العدد المفقود">؟</span>
                          : <bdi dir="ltr">{arabicNumber(number)}</bdi>}
                      </span>
                    ))}
                  </div>
                  <div className="orchard-choice-grid orchard-choice-grid-small" role="group" aria-label="اختاروا العدد المفقود">
                    {round.options.map((number) => (
                      <NumberTile
                        key={number}
                        value={number}
                        selected={selectedAnswer === number}
                        disabled={roundComplete}
                        onClick={() => {
                          setSelectedAnswer(number);
                          setFeedback(null);
                        }}
                        label={`اختيار ${arabicNumber(number)}`}
                      />
                    ))}
                  </div>
                </>
              )}

              {round.type === "order" && (
                <>
                  <div className="orchard-order-tray" role="group" aria-label="ترتيبكم الحالي">
                    {orderedNumbers.length
                      ? orderedNumbers.map((number, index) => (
                        <span className="orchard-order-chip" key={`${number}-${index}`}>
                          <bdi dir="ltr">{arabicNumber(number)}</bdi>
                        </span>
                      ))
                      : <span className="orchard-order-placeholder">ستظهر الصناديق هنا بالترتيب</span>}
                  </div>
                  <div className="orchard-choice-grid" role="group" aria-label="صناديق القافلة">
                    {round.options.map((number) => (
                      <NumberTile
                        key={number}
                        value={number}
                        selected={orderedNumbers.includes(number)}
                        disabled={roundComplete}
                        onClick={() => toggleOrderNumber(number)}
                        label={`صندوق ${arabicNumber(number)}${orderedNumbers.includes(number) ? "، أزيله من الترتيب" : "، أضفه للترتيب"}`}
                      />
                    ))}
                  </div>
                </>
              )}

              {showHint && <p className="orchard-hint" role="note">💡 {round.hint}</p>}

              {feedback && (
                <motion.p
                  key={feedback.text}
                  className={`orchard-feedback${feedback.success ? " is-success" : " is-retry"}`}
                  role="status"
                  aria-live="polite"
                  initial={reduceMotion ? false : { opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span aria-hidden="true">{feedback.success ? "🌟" : "🍃"}</span>
                  {feedback.text}
                </motion.p>
              )}
              {feedback?.success && (
                <motion.p
                  className="orchard-applause-message"
                  aria-hidden="true"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.75, y: 8 }}
                  animate={{ opacity: 1, scale: [1, 1.08, 1], y: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.45, type: "spring", bounce: 0.5 }}
                >
                  👏 أحسنتم! نجمة جديدة ✨
                </motion.p>
              )}

              <div className="orchard-controls">
                <button
                  type="button"
                  className="orchard-hint-button"
                  onClick={() => setShowHint((visible) => !visible)}
                  aria-expanded={showHint}
                >
                  {showHint ? "إخفاء التلميح" : "أحتاج تلميحاً"} <span aria-hidden="true">💡</span>
                </button>
                {roundComplete ? (
                  <button type="button" className="orchard-primary-button" onClick={continueJourney}>
                    {roundIndex === rounds.length - 1 ? "أنهي الرحلة" : "إلى المحطة التالية"} <span aria-hidden="true">←</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="orchard-primary-button"
                    onClick={checkAnswer}
                    disabled={!canCheck}
                  >
                    تحقّقوا من الإجابة <span aria-hidden="true">✓</span>
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      )}
    </section>
  );
}

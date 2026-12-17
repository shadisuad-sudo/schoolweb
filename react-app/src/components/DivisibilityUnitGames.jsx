import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import "./DivisibilityUnitGames.css";

const sixRounds = [42, 124, 123, 28, 132];
const fiveParcels = [145, 142, 230, 238, 315, 311];
const reviewCases = [
  {
    clues: [
      { rule: "٢", description: "يقبل القسمة على ٢", test: (number) => number % 2 === 0 },
      { rule: "٣", description: "يقبل القسمة على ٣", test: (number) => digitSum(number) % 3 === 0 },
    ],
    options: [45, 42, 43],
  },
  {
    clues: [
      { rule: "٥", description: "يقبل القسمة على ٥", test: (number) => number % 5 === 0 },
      { rule: "٢", description: "لا يقبل القسمة على ٢", test: (number) => number % 2 !== 0 },
    ],
    options: [130, 135, 132],
  },
  {
    clues: [
      { rule: "٣", description: "يقبل القسمة على ٣", test: (number) => digitSum(number) % 3 === 0 },
      { rule: "٥", description: "لا يقبل القسمة على ٥", test: (number) => number % 5 !== 0 },
    ],
    options: [120, 124, 123],
  },
  {
    clues: [
      { rule: "٢", description: "يقبل القسمة على ٢", test: (number) => number % 2 === 0 },
      { rule: "٥", description: "يقبل القسمة على ٥", test: (number) => number % 5 === 0 },
    ],
    options: [152, 150, 155],
  },
];

function arabicNumber(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function digitSum(value) {
  return String(value).split("").reduce((sum, digit) => sum + Number(digit), 0);
}

function digitExpression(value) {
  return String(value)
    .split("")
    .map((digit) => arabicNumber(Number(digit)))
    .join(" + ");
}

function ProgressBar({ current, total, label }) {
  return (
    <div className="unit-game-progress">
      <span>{label}</span>
      <span>{arabicNumber(current)} / {arabicNumber(total)}</span>
      <div
        className="unit-game-progress-track"
        role="progressbar"
        aria-label="تقدم اللعبة"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <span style={{ width: `${(current / total) * 100}%` }} />
      </div>
    </div>
  );
}

function IntroCard({ icon, eyebrow, title, description, onStart, reducedMotion }) {
  return (
    <motion.div
      className="unit-game-intro"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span className="unit-game-intro-icon" aria-hidden="true">{icon}</span>
      <div>
        <p className="unit-game-eyebrow">{eyebrow}</p>
        <h3>{title}</h3>
        <p>{description}</p>
        <button type="button" className="unit-game-primary" onClick={onStart}>
          ابدأوا اللعب <span aria-hidden="true">←</span>
        </button>
      </div>
    </motion.div>
  );
}

function FinishCard({ title, description, onRestart, reducedMotion }) {
  return (
    <motion.div
      className="unit-game-finish"
      initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      role="status"
      aria-live="polite"
    >
      <span className="unit-game-finish-icon" aria-hidden="true">🏆</span>
      <p className="unit-game-eyebrow">أُنجز التحدي</p>
      <h3>{title}</h3>
      <p>{description}</p>
      <button type="button" className="unit-game-primary" onClick={onRestart}>
        أعيدوا اللعب <span aria-hidden="true">↻</span>
      </button>
      <SuccessEffects showStar showConfetti />
    </motion.div>
  );
}

function SwitchChoice({ label, value, onChange, disabled }) {
  return (
    <fieldset className="six-switch-group" disabled={disabled}>
      <legend>{label}</legend>
      <div className="six-switch-options">
        {[true, false].map((answer) => (
          <button
            type="button"
            className={`six-switch-option${value === answer ? " is-selected" : ""}`}
            key={String(answer)}
            onClick={() => onChange(answer)}
            aria-pressed={value === answer}
          >
            {answer ? "نعم" : "لا"}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function DivisibilitySixCircuitGame() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [evenAnswer, setEvenAnswer] = useState(null);
  const [threeAnswer, setThreeAnswer] = useState(null);
  const [roundCleared, setRoundCleared] = useState(false);
  const [feedback, setFeedback] = useState("اضبطوا المفتاحين وفق قاعدة القسمة على ٢ وقاعدة القسمة على ٣.");
  const number = sixRounds[roundIndex];
  const clearedRounds = phase === "won" ? sixRounds.length : roundIndex + Number(roundCleared);

  function startCircuit() {
    setRoundIndex(0);
    setEvenAnswer(null);
    setThreeAnswer(null);
    setRoundCleared(false);
    setFeedback("هل العدد زوجي؟ وهل مجموع أرقامه يقبل القسمة على ٣؟");
    setPhase("playing");
  }

  function checkCircuit() {
    if (evenAnswer === null || threeAnswer === null || roundCleared) return;
    const actualEven = number % 2 === 0;
    const sum = digitSum(number);
    const actualThree = sum % 3 === 0;
    if (evenAnswer !== actualEven || threeAnswer !== actualThree) {
      setFeedback(`${arabicNumber(number)}: الزوجية ${actualEven ? "نعم" : "لا"}، ومجموع الأرقام ${digitExpression(number)} = ${arabicNumber(sum)}، وقابل للقسمة على ٣: ${actualThree ? "نعم" : "لا"}. عدّلوا المفتاحين وحاولوا.`);
      return;
    }

    const opensLock = actualEven && actualThree;
    setRoundCleared(true);
    setFeedback(opensLock
      ? `المفتاحان صحيحان! ${arabicNumber(number)} زوجي ومجموع أرقامه ${arabicNumber(sum)} يقبل القسمة على ٣، لذلك يفتح قفل الستة.`
      : `تحليل صحيح. ${arabicNumber(number)} لا يفتح قفل الستة لأن أحد الشرطين غير متحقق؛ نحتاج عددًا زوجيًا ومجموع أرقام يقبل القسمة على ٣.`);
    if (roundIndex === sixRounds.length - 1) setPhase("won");
  }

  function continueCircuit() {
    setRoundIndex((current) => current + 1);
    setEvenAnswer(null);
    setThreeAnswer(null);
    setRoundCleared(false);
    setFeedback("اضبطوا مفتاح الزوجية ومفتاح مجموع الأرقام.");
  }

  return (
    <section className="unit-arcade six-circuit" aria-labelledby="six-circuit-title">
      <header className="unit-game-heading">
        <div>
          <p className="unit-game-eyebrow">لغز مفاتيح · شرطان لفتح القفل</p>
          <h2 id="six-circuit-title">دائرة الستة</h2>
          <p>العدد يقبل القسمة على ٦ إذا كان زوجيًا، ومجموع أرقامه يقبل القسمة على ٣.</p>
        </div>
        <span className="unit-game-heading-icon" aria-hidden="true">⚡</span>
      </header>

      <div className="six-rule-strip">
        <span>زوجي</span><b aria-hidden="true">+</b><span>مجموع الأرقام من مضاعفات ٣</span><b aria-hidden="true">=</b><strong>يفتح قفل ٦</strong>
      </div>

      {phase === "intro" && (
        <IntroCard
          icon="🔐"
          eyebrow="مختبر المفاتيح"
          title="هل تستطيعون تشغيل الدائرة؟"
          description="في كل جولة افحصوا عددًا واحدًا، واضبطوا مفتاح الزوجية ومفتاح مجموع الأرقام. لا تُفتح الدائرة إلا إذا تحقّق الشرطان معًا."
          onStart={startCircuit}
          reducedMotion={reduceMotion}
        />
      )}

      {phase === "playing" && (
        <div className="six-circuit-play">
          <ProgressBar current={clearedRounds} total={sixRounds.length} label={`العدد ${arabicNumber(roundIndex + 1)} من ${arabicNumber(sixRounds.length)}`} />
          <div className={`six-circuit-board${roundCleared ? " is-complete" : ""}`}>
            <div className="six-number-display">
              <span>رمز القفل</span>
              <strong><bdi dir="ltr">{arabicNumber(number)}</bdi></strong>
              <span className="six-lock-light" aria-hidden="true">{roundCleared && number % 2 === 0 && digitSum(number) % 3 === 0 ? "💡" : "🔒"}</span>
            </div>
            <div className="six-switches">
              <SwitchChoice
                label="المفتاح الأول: هل العدد زوجي؟"
                value={evenAnswer}
                onChange={setEvenAnswer}
                disabled={roundCleared}
              />
              <SwitchChoice
                label="المفتاح الثاني: هل مجموع أرقامه يقبل القسمة على ٣؟"
                value={threeAnswer}
                onChange={setThreeAnswer}
                disabled={roundCleared}
              />
            </div>
          </div>

          <div className={`unit-game-feedback${feedback.includes("عدّلوا") ? " is-retry" : roundCleared ? " is-success" : ""}`} role="status" aria-live="polite">
            <span aria-hidden="true">{roundCleared ? "✨" : "💡"}</span>{feedback}
          </div>
          <div className="unit-game-actions">
            {!roundCleared ? (
              <button
                type="button"
                className="unit-game-primary"
                onClick={checkCircuit}
                disabled={evenAnswer === null || threeAnswer === null}
              >
                افحصوا الدائرة <span aria-hidden="true">⚙️</span>
              </button>
            ) : roundIndex < sixRounds.length - 1 ? (
              <button type="button" className="unit-game-primary" onClick={continueCircuit}>
                إلى العدد التالي <span aria-hidden="true">←</span>
              </button>
            ) : null}
          </div>
        </div>
      )}

      {phase === "won" && (
        <FinishCard
          title="أدرتم مفتاحي الستة!"
          description="تأكدتم أن القسمة على ٦ تحتاج تحقق الشرطين معًا: الزوجية، وقابلية مجموع الأرقام للقسمة على ٣."
          onRestart={startCircuit}
          reducedMotion={reduceMotion}
        />
      )}
    </section>
  );
}

export function DivisibilityFiveSortingGame() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [parcelIndex, setParcelIndex] = useState(0);
  const [parcelCleared, setParcelCleared] = useState(false);
  const [feedback, setFeedback] = useState("وجّهوا كل طرد إلى مساره حسب رقم الآحاد.");
  const number = fiveParcels[parcelIndex];
  const clearedParcels = phase === "won" ? fiveParcels.length : parcelIndex + Number(parcelCleared);

  function startSorting() {
    setParcelIndex(0);
    setParcelCleared(false);
    setFeedback("افحصوا رقم الآحاد، ثم اختاروا مسار الطرد.");
    setPhase("playing");
  }

  function sortParcel(destination) {
    if (parcelCleared) return;
    const belongsToFive = number % 5 === 0;
    const placedInFiveLane = destination === "five";
    if (belongsToFive !== placedInFiveLane) {
      setFeedback(`${arabicNumber(number)} آحاده ${arabicNumber(number % 10)}؛ يقبل القسمة على ٥ فقط إذا انتهى بـ٠ أو ٥. اختاروا المسار الآخر.`);
      return;
    }

    setParcelCleared(true);
    setFeedback(belongsToFive
      ? `وصل الطرد إلى محطته! آحاده ${arabicNumber(number % 10)}، لذلك يقبل القسمة على ٥.`
      : `تصنيف صحيح! آحاده ${arabicNumber(number % 10)}، لذلك لا يقبل القسمة على ٥.`);
    if (parcelIndex === fiveParcels.length - 1) setPhase("won");
  }

  function continueSorting() {
    setParcelIndex((current) => current + 1);
    setParcelCleared(false);
    setFeedback("طرد جديد على السير! افحصوا رقم الآحاد.");
  }

  return (
    <section className="unit-arcade five-sorter" aria-labelledby="five-sorter-title">
      <header className="unit-game-heading">
        <div>
          <p className="unit-game-eyebrow">مصنع الفرز · حركة اختيارية بلا وقت</p>
          <h2 id="five-sorter-title">محطة الطرود الخمسة</h2>
          <p>وجّهوا الطرود إلى المسار الصحيح بالاعتماد على رقم الآحاد.</p>
        </div>
        <span className="unit-game-heading-icon" aria-hidden="true">📦</span>
      </header>

      <div className="five-sort-rule"><span>٠</span><bdi>أو</bdi><span>٥</span><strong>← يقبل القسمة على ٥</strong></div>

      {phase === "intro" && (
        <IntroCard
          icon="🚚"
          eyebrow="سير الطرود"
          title="ساعدوا سائق المحطة على الفرز"
          description="افحصوا لوحة كل طرد، ثم اختاروا: مسار القسمة على ٥ أو المسار الآخر. يمكنكم التفكير بهدوء؛ لا يوجد مؤقّت."
          onStart={startSorting}
          reducedMotion={reduceMotion}
        />
      )}

      {phase === "playing" && (
        <div className="five-sort-play">
          <ProgressBar current={clearedParcels} total={fiveParcels.length} label={`الطرد ${arabicNumber(parcelIndex + 1)} من ${arabicNumber(fiveParcels.length)}`} />
          <div className="five-sort-conveyor">
            <span className="five-sort-conveyor-label">سير المصنع</span>
            <motion.div
              key={number}
              className={`five-sort-parcel${parcelCleared ? " is-sorted" : ""}`}
              initial={reduceMotion ? false : { opacity: 0, x: 28, rotate: 3 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.24 }}
            >
              <span aria-hidden="true">📦</span>
              <small>رقم الطرد</small>
              <strong><bdi dir="ltr">{arabicNumber(number)}</bdi></strong>
              <span className="five-sort-barcode" aria-hidden="true">▥ ▥ ▥</span>
            </motion.div>
            <div className="five-sort-belt" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          </div>

          <div className="five-sort-destinations" role="group" aria-label="اختاروا مسار الطرد">
            <button type="button" className="five-sort-bin five-sort-yes" onClick={() => sortParcel("five")} disabled={parcelCleared}>
              <span aria-hidden="true">🟢</span>
              <strong>يقبل القسمة على ٥</strong>
              <small>ينتهي بـ٠ أو ٥</small>
            </button>
            <button type="button" className="five-sort-bin five-sort-no" onClick={() => sortParcel("other")} disabled={parcelCleared}>
              <span aria-hidden="true">📮</span>
              <strong>مسار آخر</strong>
              <small>لا ينتهي بـ٠ أو ٥</small>
            </button>
          </div>

          <div className={`unit-game-feedback${feedback.includes("اختاروا المسار الآخر") ? " is-retry" : parcelCleared ? " is-success" : ""}`} role="status" aria-live="polite">
            <span aria-hidden="true">{parcelCleared ? "✨" : "💡"}</span>{feedback}
          </div>
          <div className="unit-game-actions">
            {parcelCleared && parcelIndex < fiveParcels.length - 1 && (
              <button type="button" className="unit-game-primary" onClick={continueSorting}>
                استقبلوا الطرد التالي <span aria-hidden="true">←</span>
              </button>
            )}
          </div>
        </div>
      )}

      {phase === "won" && (
        <FinishCard
          title="أنجزتم فرز الطرود!"
          description="تذكروا قاعدة المحطة: كل عدد ينتهي بصفر أو خمسة يقبل القسمة على ٥."
          onRestart={startSorting}
          reducedMotion={reduceMotion}
        />
      )}
    </section>
  );
}

function describeNumber(number) {
  const sum = digitSum(number);
  const lastDigit = number % 10;
  const properties = [
    number % 2 === 0 ? "زوجي" : "فردي",
    sum % 3 === 0 ? `مجموع أرقامه ${arabicNumber(sum)} يقبل القسمة على ٣` : `مجموع أرقامه ${arabicNumber(sum)} لا يقبل القسمة على ٣`,
    number % 5 === 0 ? "ينتهي بـ٠ أو ٥" : `آحاده ${arabicNumber(lastDigit)}`,
  ];
  return properties.join("، ");
}

export function DivisibilityReviewDetectiveGame() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [caseIndex, setCaseIndex] = useState(0);
  const [suspect, setSuspect] = useState(null);
  const [caseCleared, setCaseCleared] = useState(false);
  const [feedback, setFeedback] = useState("اقرؤوا الأدلة، ثم اختاروا العدد الذي يطابقها جميعًا.");
  const currentCase = reviewCases[caseIndex];
  const completedCases = phase === "won" ? reviewCases.length : caseIndex + Number(caseCleared);

  function startInvestigation() {
    setCaseIndex(0);
    setSuspect(null);
    setCaseCleared(false);
    setFeedback("افحصوا كل دليل على حدة، ثم اختاروا المشتبه به المناسب.");
    setPhase("playing");
  }

  function investigate() {
    if (suspect === null || caseCleared) return;
    const number = currentCase.options[suspect];
    const satisfiesAllClues = currentCase.clues.every((clue) => clue.test(number));
    if (!satisfiesAllClues) {
      setFeedback(`${arabicNumber(number)} لا يطابق كل الأدلة: ${describeNumber(number)}. راجعوا الشرطين وحاولوا ثانية.`);
      return;
    }

    setCaseCleared(true);
    setFeedback(`تم حل القضية! ${arabicNumber(number)} يطابق الدليلين: ${describeNumber(number)}.`);
    if (caseIndex === reviewCases.length - 1) setPhase("won");
  }

  function continueInvestigation() {
    setCaseIndex((current) => current + 1);
    setSuspect(null);
    setCaseCleared(false);
    setFeedback("قضية جديدة: اجمعوا الأدلة قبل اختيار العدد.");
  }

  return (
    <section className="unit-arcade review-detective" aria-labelledby="review-detective-title">
      <header className="unit-game-heading">
        <div>
          <p className="unit-game-eyebrow">ملفات سرية · مراجعة قواعد القسمة</p>
          <h2 id="review-detective-title">محقّقو الأعداد</h2>
          <p>حلّوا القضايا باستخدام أدلة القسمة على ٢ و٣ و٥ و٦.</p>
        </div>
        <span className="unit-game-heading-icon" aria-hidden="true">🕵️</span>
      </header>

      <div className="detective-rule-key" aria-label="تذكير بقواعد القسمة">
        <span>٢: عدد زوجي</span><span>٣: مجموع الأرقام</span><span>٥: الآحاد ٠ أو ٥</span><span>٦: يحقق قاعدتي ٢ و٣</span>
      </div>

      {phase === "intro" && (
        <IntroCard
          icon="🔎"
          eyebrow="قسم التحريات الرياضية"
          title="هل تستطيعون حل الملفات الأربعة؟"
          description="كل قضية تحمل دليلين. افحصوا الأعداد الثلاثة، واختاروا المشتبه به الوحيد الذي يطابق جميع الأدلة."
          onStart={startInvestigation}
          reducedMotion={reduceMotion}
        />
      )}

      {phase === "playing" && (
        <div className="detective-play">
          <ProgressBar current={completedCases} total={reviewCases.length} label={`القضية ${arabicNumber(caseIndex + 1)} من ${arabicNumber(reviewCases.length)}`} />
          <div className="detective-case">
            <div className="detective-evidence">
              <span className="detective-stamp" aria-hidden="true">أدلة</span>
              {currentCase.clues.map((clue) => (
                <div className="detective-clue" key={`${clue.rule}-${clue.description}`}>
                  <span aria-hidden="true">✦</span>{clue.description}
                </div>
              ))}
            </div>
            <div className="detective-suspects" role="group" aria-label="اختاروا العدد المطابق للأدلة">
              {currentCase.options.map((number, index) => (
                <motion.button
                  type="button"
                  className={`detective-suspect${suspect === index ? " is-selected" : ""}${caseCleared && suspect === index ? " is-cleared" : ""}`}
                  key={number}
                  onClick={() => {
                    if (!caseCleared) {
                      setSuspect(index);
                      setFeedback("تحققوا أن العدد يطابق الدليلين معًا.");
                    }
                  }}
                  disabled={caseCleared}
                  aria-pressed={suspect === index}
                  aria-label={`مشتبه به رقم ${arabicNumber(index + 1)}: العدد ${arabicNumber(number)}`}
                  whileHover={reduceMotion || caseCleared ? undefined : { y: -4 }}
                  whileTap={reduceMotion || caseCleared ? undefined : { scale: 0.97 }}
                >
                  <span className="detective-suspect-icon" aria-hidden="true">🔢</span>
                  <small>مشتبه به {arabicNumber(index + 1)}</small>
                  <strong><bdi dir="ltr">{arabicNumber(number)}</bdi></strong>
                  <span className="detective-suspect-line" aria-hidden="true" />
                </motion.button>
              ))}
            </div>
          </div>

          <div className={`unit-game-feedback${feedback.includes("لا يطابق") ? " is-retry" : caseCleared ? " is-success" : ""}`} role="status" aria-live="polite">
            <span aria-hidden="true">{caseCleared ? "✨" : "💡"}</span>{feedback}
          </div>
          <div className="unit-game-actions">
            {!caseCleared ? (
              <button type="button" className="unit-game-primary" onClick={investigate} disabled={suspect === null}>
                افحصوا الأدلة <span aria-hidden="true">🔍</span>
              </button>
            ) : caseIndex < reviewCases.length - 1 ? (
              <button type="button" className="unit-game-primary" onClick={continueInvestigation}>
                افتحوا الملف التالي <span aria-hidden="true">←</span>
              </button>
            ) : null}
          </div>
        </div>
      )}

      {phase === "won" && (
        <FinishCard
          title="أُغلقت كل القضايا!"
          description="ربطتم قواعد القسمة المختلفة واستعملتم أكثر من دليل للوصول إلى الحل."
          onRestart={startInvestigation}
          reducedMotion={reduceMotion}
        />
      )}
    </section>
  );
}

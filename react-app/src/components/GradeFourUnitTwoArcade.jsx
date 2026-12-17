import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import "./GradeFourUnitTwoArcade.css";

const noCarryAdditionRounds = [
  { first: "٢٣٤٬٠٠٠", second: "١٢٥٬٠٠٠", result: "٣٥٩٬٠٠٠", tileOrder: [3, 2, 5, 1, 4, 0] },
  { first: "٤٣١٬٢٦٠", second: "٢٥٨٬٧٣٠", result: "٦٨٩٬٩٩٠", tileOrder: [1, 4, 0, 2, 5, 3] },
  { first: "٥٢٠٬٣١٤", second: "١٧٨٬٤٢٥", result: "٦٩٨٬٧٣٩", tileOrder: [5, 2, 0, 4, 1, 3] },
];

const carryAdditionRounds = [
  { first: "٤٧٨٬٣٥٦", second: "٣٢٥٬٧٨٩" },
  { first: "٢٦٣٬٤٧٥", second: "١٥٨٬٢٦٨" },
  { first: "٥٩٤٬٢٨٦", second: "٣١٧٬٨٥٩" },
];

const noBorrowSubtractionRounds = [
  { first: "٧٦٥٬٤٣٢", second: "١٢٣٬١١١", result: "٦٤٢٬٣٢١" },
  { first: "٩٨٧٬٦٥٤", second: "٢٣٤٬١٢٣", result: "٧٥٣٬٥٣١" },
  { first: "٥٤٨٬٩٧٦", second: "١٢٦٬٤٣٢", result: "٤٢٢٬٥٤٤" },
];

const roundingRounds = [
  { number: "٤٬٥٤٠٬٠٠٠", lower: "٤٬٠٠٠٬٠٠٠", upper: "٥٬٠٠٠٬٠٠٠", position: 54, answer: "٥٬٠٠٠٬٠٠٠" },
  { number: "٢٬٣٦٠٬٠٠٠", lower: "٢٬٠٠٠٬٠٠٠", upper: "٣٬٠٠٠٬٠٠٠", position: 36, answer: "٢٬٠٠٠٬٠٠٠" },
  { number: "٧٬٧١٠٬٠٠٠", lower: "٧٬٠٠٠٬٠٠٠", upper: "٨٬٠٠٠٬٠٠٠", position: 71, answer: "٨٬٠٠٠٬٠٠٠" },
];

const reviewRounds = [
  { question: "٢٣٤٬٠٠٠ + ١٢٥٬٠٠٠", options: ["٣٤٩٬٠٠٠", "٣٥٩٬٠٠٠", "٣٦٩٬٠٠٠"], answer: "٣٥٩٬٠٠٠", hint: "اجمعوا قيمة كل منزلة، ثم اقرؤوا الناتج من اليسار إلى اليمين." },
  { question: "٧٦٥٬٤٣٢ − ١٢٣٬١١١", options: ["٦٣٢٬٣٢١", "٦٤٢٬٣٢١", "٦٥٢٬٣٢١"], answer: "٦٤٢٬٣٢١", hint: "اطرحوا أرقام المنازل المتناظرة من دون استلاف." },
  { question: "قرّبوا ٤٬٥٤٠٬٠٠٠ إلى أقرب مليون", options: ["٤٬٠٠٠٬٠٠٠", "٥٬٠٠٠٬٠٠٠", "٤٬٥٠٠٬٠٠٠"], answer: "٥٬٠٠٠٬٠٠٠", hint: "قارنوا العدد بمنتصف المسافة بين أربعة ملايين وخمسة ملايين." },
];

const gameDetails = {
  "u2-l2": ["قوافل الجمع الهادئ", "🚚", "احسبوا المجموع ثم ركّبوا قطع أرقامه في لوحة المنازل."],
  "u2-l3": ["ورشة ترحيل الحمل", "⚙️", "اكتبوا آحاد كل عمود، ثم مرّروا الحمل إلى العمود التالي."],
  "u2-l4": ["حفّارة الفروقات", "⛏️", "احفروا الناتج بطرح كل منزلة من نظيرتها من دون استلاف."],
  "u2-l5": ["جسر الاستلاف", "🌉", "اختاروا مصدر الاستلاف، ثم اعبروا الخانات حتى يظهر الفرق."],
  "u2-l6": ["مدرج خط الأعداد", "🛫", "حدّدوا أي مليون أقرب إلى العدد على خط الأعداد."],
  "u2-l7": ["محطات إنقاذ المدينة", "🏙️", "أنقذوا ثلاث محطات بمراجعة الجمع والطرح والتقريب."],
};

function toDigits(value) {
  return String(value ?? "").replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function toArabic(value) {
  return String(value ?? "").replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function plainDigits(value) {
  return toDigits(value).replace(/[٬,]/g, "");
}

function UnitTwoFrame({ lesson, phase, round, total, feedback, onStart, onRestart, children }) {
  const reduceMotion = useReducedMotion();
  const [title, icon, instruction] = gameDetails[lesson.id];

  return (
    <section className={`g4-u2-game g4-u2-game-${lesson.id}`} aria-labelledby="g4-u2-title">
      <header className="g4-u2-header">
        <div>
          <p>جمع الأعداد وطرحها ضمن الملايين · مهمة أركيد</p>
          <h2 id="g4-u2-title">{title}</h2>
          <span>{instruction}</span>
        </div>
        <span className="g4-u2-icon" aria-hidden="true">{icon}</span>
      </header>

      {phase === "intro" && (
        <motion.div
          className="g4-u2-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span aria-hidden="true">{icon}</span>
          <div>
            <p>مهمة جديدة</p>
            <h3>{lesson.title}</h3>
            <button type="button" className="g4-u2-button" onClick={onStart}>ابدؤوا المهمة <span aria-hidden="true">←</span></button>
          </div>
        </motion.div>
      )}

      {phase === "playing" && (
        <div className="g4-u2-board">
          <div className="g4-u2-progress">
            <span>المحطة {toArabic(round)} من {toArabic(total)}</span>
            <div role="progressbar" aria-label="تقدم اللعبة" aria-valuemin={0} aria-valuemax={total} aria-valuenow={round}>
              <span style={{ width: `${(round / total) * 100}%` }} />
            </div>
          </div>
          {children}
          <p className="g4-u2-feedback" role="status" aria-live="polite">{feedback}</p>
        </div>
      )}

      {phase === "won" && (
        <motion.div
          className="g4-u2-won"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true">🏆</span>
          <p>أُنجز التحدي</p>
          <h3>{title}</h3>
          <p>{feedback}</p>
          <button type="button" className="g4-u2-button" onClick={onRestart}>أعيدوا اللعب <span aria-hidden="true">↻</span></button>
          <SuccessEffects showStar showConfetti />
        </motion.div>
      )}
    </section>
  );
}

function ColumnSumCaravan({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedTile, setSelectedTile] = useState(null);
  const [placedTiles, setPlacedTiles] = useState({});
  const [feedback, setFeedback] = useState("ابدؤوا من أعلى منزلة، واجمعوا رقمَي كل عمود.");
  const round = noCarryAdditionRounds[roundIndex];
  const resultDigits = plainDigits(round.result);

  function start() {
    setRoundIndex(0);
    setSelectedTile(null);
    setPlacedTiles({});
    setFeedback("ابدؤوا من أعلى منزلة، واجمعوا رقمَي كل عمود.");
    setPhase("playing");
  }

  function chooseTile(index) {
    setSelectedTile(index);
    setFeedback(`اختيرت قطعة الرقم ${resultDigits[index]}. انقلوها إلى منزلة الناتج الصحيحة.`);
  }

  function placeTile(slotIndex) {
    if (selectedTile === null) {
      setFeedback("اختاروا قطعة رقم من الصينية أولاً، ثم ضعوها في خانتها.");
      return;
    }
    if (resultDigits[selectedTile] !== resultDigits[slotIndex]) {
      setFeedback("هذه القطعة لا تناسب المنزلة المحددة. اجمعوا رقمي العمود ثم اختاروا قطعة أخرى.");
      return;
    }
    const next = { ...placedTiles, [slotIndex]: selectedTile };
    setPlacedTiles(next);
    setSelectedTile(null);
    if (Object.keys(next).length === resultDigits.length) {
      setFeedback(`اكتمل الناتج ${round.result} من دون نقل أي حمل.`);
      if (roundIndex === noCarryAdditionRounds.length - 1) setPhase("won");
    } else {
      setFeedback("قطعة صحيحة! تابعوا تركيب بقية المنازل.");
    }
  }

  function next() {
    setRoundIndex((index) => index + 1);
    setSelectedTile(null);
    setPlacedTiles({});
    setFeedback("قافلة جديدة وصلت. اجمعوا أرقام الخانات المتناظرة.");
  }

  return (
    <UnitTwoFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={noCarryAdditionRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u2-question">ركّبوا قطع الناتج في منازلها. اختروا قطعة ثم اضغطوا خانتها المناسبة.</p>
      <div className="g4-u2-equation"><bdi>{round.first}</bdi><span>+</span><bdi>{round.second}</bdi></div>
      <div className="g4-u2-puzzle-grid" role="group" aria-label="لوحة تركيب الناتج">
        {resultDigits.split("").map((digit, index) => (
          <button
            type="button"
            className={Object.hasOwn(placedTiles, index) ? "is-filled" : ""}
            key={`${digit}-${index}`}
            onClick={() => placeTile(index)}
            disabled={Object.hasOwn(placedTiles, index)}
            aria-label={`${["مئات الألوف", "عشرات الألوف", "الألوف", "المئات", "العشرات", "الآحاد"][index]}: ${Object.hasOwn(placedTiles, index) ? toArabic(digit) : "خانة فارغة"}`}
          >
            <small>{["مئات الألوف", "عشرات الألوف", "الألوف", "المئات", "العشرات", "الآحاد"][index]}</small>
            <strong>{Object.hasOwn(placedTiles, index) ? toArabic(resultDigits[placedTiles[index]]) : "؟"}</strong>
          </button>
        ))}
      </div>
      {Object.keys(placedTiles).length < resultDigits.length ? (
        <div className="g4-u2-puzzle-tray" role="group" aria-label="قطع أرقام الناتج">
          {round.tileOrder.map((tileIndex) => (
            <button
              type="button"
              className={selectedTile === tileIndex ? "is-selected" : ""}
              key={tileIndex}
              onClick={() => chooseTile(tileIndex)}
              disabled={Object.values(placedTiles).includes(tileIndex)}
              aria-pressed={selectedTile === tileIndex}
            >
              <span aria-hidden="true">🧩</span>{toArabic(resultDigits[tileIndex])}
            </button>
          ))}
        </div>
      ) : roundIndex < noCarryAdditionRounds.length - 1 ? (
        <button type="button" className="g4-u2-button" onClick={next}>استقبلوا القافلة التالية ←</button>
      ) : null}
    </UnitTwoFrame>
  );
}

function CarryRelayWorkshop({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [column, setColumn] = useState(0);
  const [digitAnswer, setDigitAnswer] = useState(null);
  const [carryAnswer, setCarryAnswer] = useState(null);
  const [carryIn, setCarryIn] = useState(0);
  const [resultDigits, setResultDigits] = useState(Array(6).fill(null));
  const [feedback, setFeedback] = useState("احسبوا مجموع العمود، ثم حدّدوا الآحاد والحمل.");
  const round = carryAdditionRounds[roundIndex];
  const firstDigits = plainDigits(round.first).split("").reverse().map(Number);
  const secondDigits = plainDigits(round.second).split("").reverse().map(Number);
  const currentTotal = firstDigits[column] + secondDigits[column] + carryIn;
  const expectedDigit = currentTotal % 10;
  const expectedCarry = Math.floor(currentTotal / 10);

  function start() {
    setRoundIndex(0);
    setColumn(0);
    setDigitAnswer(null);
    setCarryAnswer(null);
    setCarryIn(0);
    setResultDigits(Array(6).fill(null));
    setFeedback("احسبوا مجموع العمود، ثم حدّدوا الآحاد والحمل.");
    setPhase("playing");
  }

  function checkColumn() {
    if (digitAnswer === null || carryAnswer === null) return;
    if (digitAnswer !== expectedDigit || carryAnswer !== expectedCarry) {
      setFeedback(`مجموع العمود هو ${toArabic(currentTotal)}. أعيدوا اختيار الآحاد والحمل.`);
      return;
    }
    const nextDigits = [...resultDigits];
    nextDigits[5 - column] = expectedDigit;
    setResultDigits(nextDigits);
    if (column === 5) {
      const result = expectedCarry ? `${expectedCarry}${nextDigits.join("")}` : nextDigits.join("");
      setFeedback(`أحسنتم! الناتج ${toArabic(result)}، وقد انتقل الحمل إلى موضعه الصحيح.`);
      if (roundIndex === carryAdditionRounds.length - 1) setPhase("won");
      return;
    }
    setCarryIn(expectedCarry);
    setColumn((index) => index + 1);
    setDigitAnswer(null);
    setCarryAnswer(null);
    setFeedback(expectedCarry
      ? `مرّروا الحمل ${toArabic(expectedCarry)} إلى العمود التالي.`
      : "لا حمل في هذا العمود؛ تابعوا إلى العمود التالي.");
  }

  function next() {
    setRoundIndex((index) => index + 1);
    setColumn(0);
    setDigitAnswer(null);
    setCarryAnswer(null);
    setCarryIn(0);
    setResultDigits(Array(6).fill(null));
    setFeedback("جمع جديد على خط الإنتاج. ابدؤوا من الآحاد.");
  }

  return (
    <UnitTwoFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={carryAdditionRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u2-question">اجمعوا العمود المضيء. اكتبوا رقم الآحاد وحدّدوا ما إذا كان هناك حمل.</p>
      <div className="g4-u2-equation"><bdi>{round.first}</bdi><span>+</span><bdi>{round.second}</bdi></div>
      <div className="g4-u2-carry-equation">
        <strong>{toArabic(firstDigits[column])}</strong><span>+</span><strong>{toArabic(secondDigits[column])}</strong><span>+</span><strong>{toArabic(carryIn)} حمل</strong><span>= ؟</span>
      </div>
      <div className="g4-u2-result-strip" aria-label="خانات الناتج">
        {resultDigits.map((digit, index) => <span className={index === 5 - column ? "is-active" : digit !== null ? "is-filled" : ""} key={index}>{digit === null ? "؟" : toArabic(digit)}</span>)}
      </div>
      <div className="g4-u2-answer-controls">
        <fieldset>
          <legend>رقم الآحاد في مجموع العمود</legend>
          <div className="g4-u2-digit-pad compact">
            {Array.from({ length: 10 }, (_, digit) => (
              <button type="button" className={digitAnswer === digit ? "is-selected" : ""} aria-pressed={digitAnswer === digit} key={digit} onClick={() => setDigitAnswer(digit)}>{toArabic(digit)}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>الحمل إلى العمود التالي</legend>
          <div className="g4-u2-carry-options">
            {[0, 1].map((carry) => (
              <button type="button" className={carryAnswer === carry ? "is-selected" : ""} aria-pressed={carryAnswer === carry} key={carry} onClick={() => setCarryAnswer(carry)}>{carry ? "أحمل ١" : "لا حمل"}</button>
            ))}
          </div>
        </fieldset>
      </div>
      <button type="button" className="g4-u2-button" disabled={digitAnswer === null || carryAnswer === null} onClick={checkColumn}>ثبّتوا الخانة <span aria-hidden="true">⚙️</span></button>
      {column === 5 && resultDigits.every((digit) => digit !== null) && roundIndex < carryAdditionRounds.length - 1 && <button type="button" className="g4-u2-button is-secondary" onClick={next}>ابدؤوا عملية الجمع التالية ←</button>}
    </UnitTwoFrame>
  );
}

function DifferenceDigger({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [feedback, setFeedback] = useState("اطرحوا أرقام كل عمود، وابدؤوا من المنزلة الأكبر.");
  const round = noBorrowSubtractionRounds[roundIndex];
  const firstDigits = plainDigits(round.first);
  const secondDigits = plainDigits(round.second);
  const resultDigits = plainDigits(round.result);
  const column = answers.length;

  function start() {
    setRoundIndex(0);
    setAnswers([]);
    setFeedback("اطرحوا أرقام كل عمود، وابدؤوا من المنزلة الأكبر.");
    setPhase("playing");
  }

  function chooseDigit(digit) {
    if (digit !== resultDigits[column]) {
      setFeedback("اطرحوا رقم الأسفل من رقم الأعلى في العمود المحدد.");
      return;
    }
    const next = [...answers, digit];
    setAnswers(next);
    if (next.length === resultDigits.length) {
      setFeedback(`اكتمل الفرق ${round.result} من دون استلاف.`);
      if (roundIndex === noBorrowSubtractionRounds.length - 1) setPhase("won");
    } else {
      setFeedback("فُتحت خانة صحيحة! تابعوا الحفر إلى العمود التالي.");
    }
  }

  function next() {
    setRoundIndex((index) => index + 1);
    setAnswers([]);
    setFeedback("موقع جديد ظهر على الخريطة. اطرحوا كل عمود على حدة.");
  }

  return (
    <UnitTwoFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={noBorrowSubtractionRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u2-question">اكتبوا رقم الفرق في كل خانة مضيئة:</p>
      <div className="g4-u2-equation"><bdi>{round.first}</bdi><span>−</span><bdi>{round.second}</bdi></div>
      <div className="g4-u2-column-row subtraction" aria-label="خانات الفرق">
        {resultDigits.split("").map((digit, index) => (
          <div className={index < answers.length ? "is-filled" : index === column ? "is-active" : ""} key={`${digit}-${index}`}>
            <small>{firstDigits[index]} − {secondDigits[index]}</small>
            <strong>{answers[index] ?? "؟"}</strong>
          </div>
        ))}
      </div>
      {answers.length < resultDigits.length ? (
        <div className="g4-u2-digit-pad" role="group" aria-label="اختاروا رقم الفرق">
          {Array.from({ length: 10 }, (_, digit) => (
            <button type="button" key={digit} onClick={() => chooseDigit(String(digit))}>{toArabic(digit)}</button>
          ))}
        </div>
      ) : roundIndex < noBorrowSubtractionRounds.length - 1 ? (
        <button type="button" className="g4-u2-button" onClick={next}>انتقلوا إلى موقع جديد ←</button>
      ) : null}
    </UnitTwoFrame>
  );
}

function BorrowBridge({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [stage, setStage] = useState("borrow");
  const [column, setColumn] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [feedback, setFeedback] = useState("لاحظوا أن الآحاد لا تكفي؛ من أي منزلة نبدأ الاستلاف؟");
  const resultDigits = ["٣", "٧", "٤", "٣", "٢", "٢"];
  const subtractionDigits = ["2", "2", "3", "4", "7", "3"];

  function start() {
    setStage("borrow");
    setColumn(0);
    setAnswers([]);
    setFeedback("لاحظوا أن الآحاد لا تكفي؛ من أي منزلة نبدأ الاستلاف؟");
    setPhase("playing");
  }

  function chooseBorrow(source) {
    if (source !== "مئات الألوف") {
      setFeedback("الأصفار لا تستطيع أن تعطي؛ ابحثوا إلى اليسار عن أول منزلة غير صفرية.");
      return;
    }
    setStage("subtract");
    setFeedback("صحيح! استلفنا من مئات الألوف، ومرّرنا الاستلاف عبر الأصفار إلى الآحاد.");
  }

  function chooseDigit(digit) {
    if (digit !== subtractionDigits[column]) {
      setFeedback("استخدموا الأرقام بعد الاستلاف: ٤، ٩، ٩، ٩، ٩، ١٠.");
      return;
    }
    const next = [...answers, digit];
    setAnswers(next);
    if (next.length === subtractionDigits.length) {
      setFeedback("أحسنتم! الفرق ٣٧٤٬٣٢٢؛ عبر الاستلاف الأصفار حتى وصل إلى الآحاد.");
      setPhase("won");
    } else {
      setColumn((index) => index + 1);
      setFeedback("خانة صحيحة. تابعوا الطرح باستخدام الخانات بعد الاستلاف.");
    }
  }

  return (
    <UnitTwoFrame lesson={lesson} phase={phase} round={stage === "borrow" ? 1 : column + 2} total={7} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u2-question">أوجدوا الفرق: <bdi>٥٠٠٬٠٠٠ − ١٢٥٬٦٧٨</bdi></p>
      {stage === "borrow" ? (
        <>
          <div className="g4-u2-borrow-original"><span>٥٠٠٬٠٠٠</span><span>−</span><span>١٢٥٬٦٧٨</span></div>
          <p className="g4-u2-borrow-hint">في الآحاد: ٠ − ٨ لا يمكن من دون استلاف. اختاروا المنزلة التي تبدأ منها سلسلة الاستلاف.</p>
          <div className="g4-u2-borrow-sources" role="group" aria-label="مصدر الاستلاف">
            {["المئات", "الألوف", "عشرات الألوف", "مئات الألوف"].map((source) => (
              <button type="button" key={source} onClick={() => chooseBorrow(source)}>{source}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="g4-u2-borrow-chain" aria-label="الخانات بعد الاستلاف">
            {["٤", "٩", "٩", "٩", "٩", "١٠"].map((digit, index) => <span className={index === 5 - column ? "is-active" : index > 5 - column ? "is-filled" : ""} key={index}>{digit}</span>)}
          </div>
          <p className="g4-u2-borrow-hint">اطرحوا رقم الأسفل بعد الاستلاف في الخانة المضيئة.</p>
          <div className="g4-u2-digit-pad" role="group" aria-label="اختاروا رقم الفرق">
            {Array.from({ length: 10 }, (_, digit) => (
              <button type="button" key={digit} onClick={() => chooseDigit(String(digit))}>{toArabic(digit)}</button>
            ))}
          </div>
          <div className="g4-u2-borrow-result" aria-label="خانات الفرق">
            {resultDigits.map((_, index) => <span className={index >= resultDigits.length - answers.length ? "is-filled" : ""} key={index}>{answers[resultDigits.length - index - 1] || "؟"}</span>)}
          </div>
        </>
      )}
    </UnitTwoFrame>
  );
}

function RoundingRunway({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [feedback, setFeedback] = useState("قارنوا موضع العدد بمنتصف خط الأعداد.");
  const round = roundingRounds[roundIndex];

  function start() {
    setRoundIndex(0);
    setFeedback("قارنوا موضع العدد بمنتصف خط الأعداد.");
    setPhase("playing");
  }

  function choose(value) {
    if (value !== round.answer) {
      setFeedback("انحرفت الطائرة عن أقرب مليون. هل العدد قبل المنتصف أم بعده؟");
      return;
    }
    setFeedback(`هبوط موفق! ${round.number} أقرب إلى ${round.answer}.`);
    if (roundIndex === roundingRounds.length - 1) setPhase("won");
    else setRoundIndex((index) => index + 1);
  }

  return (
    <UnitTwoFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={roundingRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u2-question">وجّهوا الطائرة إلى أقرب مليون للعدد <strong>{round.number}</strong>.</p>
      <div className="g4-u2-number-line">
        <div className="g4-u2-line-track">
          <span className="g4-u2-number-marker" style={{ left: `${round.position}%` }} aria-label={`موضع العدد ${round.number}`}>✈️</span>
          <span className="g4-u2-midpoint" />
        </div>
        <div className="g4-u2-line-labels"><strong>{round.lower}</strong><span>منتصف المسافة</span><strong>{round.upper}</strong></div>
      </div>
      <div className="g4-u2-rounding-targets" role="group" aria-label="اختاروا أقرب مليون">
        {[round.lower, round.upper].map((value) => (
          <button type="button" key={value} onClick={() => choose(value)}><span aria-hidden="true">🛬</span>{value}</button>
        ))}
      </div>
    </UnitTwoFrame>
  );
}

function CityRescueReview({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [station, setStation] = useState(0);
  const [feedback, setFeedback] = useState("أنقذوا المحطات الثلاث بحل تحديات الجمع والطرح والتقريب.");
  const current = reviewRounds[station];

  function start() {
    setStation(0);
    setFeedback("أنقذوا المحطات الثلاث بحل تحديات الجمع والطرح والتقريب.");
    setPhase("playing");
  }

  function answer(value) {
    if (value !== current.answer) {
      setFeedback(`المحطة ما زالت بحاجة إلى إصلاح. ${current.hint}`);
      return;
    }
    setFeedback("عادت الطاقة إلى المحطة! انتقلوا إلى التحدي التالي.");
    if (station === reviewRounds.length - 1) setPhase("won");
    else setStation((index) => index + 1);
  }

  return (
    <UnitTwoFrame lesson={lesson} phase={phase} round={station + 1} total={reviewRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u2-question">محطة {toArabic(station + 1)}: أصلحوا شاشة المدينة بإيجاد الإجابة.</p>
      <div className="g4-u2-review-screen">
        <span aria-hidden="true">{["➕", "➖", "📍"][station]}</span>
        <strong><bdi>{current.question}</bdi></strong>
      </div>
      <div className="g4-u2-review-options" role="group" aria-label="إجابات المحطة">
        {current.options.map((option) => (
          <button type="button" key={option} onClick={() => answer(option)}>{option}</button>
        ))}
      </div>
    </UnitTwoFrame>
  );
}

export default function GradeFourUnitTwoArcade({ lesson }) {
  switch (lesson.id) {
    case "u2-l2":
      return <ColumnSumCaravan lesson={lesson} />;
    case "u2-l3":
      return <CarryRelayWorkshop lesson={lesson} />;
    case "u2-l4":
      return <DifferenceDigger lesson={lesson} />;
    case "u2-l5":
      return <BorrowBridge lesson={lesson} />;
    case "u2-l6":
      return <RoundingRunway lesson={lesson} />;
    case "u2-l7":
      return <CityRescueReview lesson={lesson} />;
    default:
      return null;
  }
}

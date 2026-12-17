import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import "./GradeFourUnitOneArcade.css";

const placeNames = ["مئات الألوف", "عشرات الألوف", "الألوف", "المئات", "العشرات", "الآحاد"];

const placeRounds = [
  { number: "٣٥٢٬١٠٤", digit: "٥", place: 1, value: "٥٠٬٠٠٠" },
  { number: "٦٨٤٬٢١٩", digit: "٦", place: 0, value: "٦٠٠٬٠٠٠" },
  { number: "٩١٧٬٣٠٦", digit: "٣", place: 3, value: "٣٠٠" },
];

const expandedRounds = [
  {
    number: "٤٣٠٬٢٠٥",
    terms: ["٢٠٠", "٤٠٠٬٠٠٠", "٥", "٣٠٬٠٠٠"],
    order: ["٤٠٠٬٠٠٠", "٣٠٬٠٠٠", "٢٠٠", "٥"],
  },
  {
    number: "٦٠٧٬٠٤٢",
    terms: ["٤٠", "٦٠٠٬٠٠٠", "٢", "٧٬٠٠٠"],
    order: ["٦٠٠٬٠٠٠", "٧٬٠٠٠", "٤٠", "٢"],
  },
  {
    number: "٩٥٣٬٦٠٨",
    terms: ["٦٠٠", "٩٠٠٬٠٠٠", "٨", "٣٬٠٠٠", "٥٠٬٠٠٠"],
    order: ["٩٠٠٬٠٠٠", "٥٠٬٠٠٠", "٣٬٠٠٠", "٦٠٠", "٨"],
  },
];

const placePairs = [
  { left: "الرقم ٧ في ٧٢٤٬٠٠٠", right: "٧٠٠٬٠٠٠" },
  { left: "الرقم ٣ في ٥٣٬١٠٠", right: "٣٬٠٠٠" },
  { left: "الرقم ٤ في ٢٤٥", right: "٤٠" },
];

const orderingRounds = [
  { values: ["٤٥٦٬٧٨٩", "٤٥٦٬٧٩٨", "٤٥٦٬٧٨٧", "٤٥٦٬٧٩٠"], order: ["٤٥٦٬٧٨٧", "٤٥٦٬٧٨٩", "٤٥٦٬٧٩٠", "٤٥٦٬٧٩٨"] },
  { values: ["٣٠٥٬١٠٠", "٣٥٠٬٠١٠", "٣٠٥٬٠١٠", "٣٥٠٬١٠٠"], order: ["٣٠٥٬٠١٠", "٣٠٥٬١٠٠", "٣٥٠٬٠١٠", "٣٥٠٬١٠٠"] },
  { values: ["٨٧٢٬٣٤٠", "٨٧٢٬٣٠٤", "٨٧٣٬٢٠٤", "٨٧٢٬٣٠٠"], order: ["٨٧٢٬٣٠٠", "٨٧٢٬٣٠٤", "٨٧٢٬٣٤٠", "٨٧٣٬٢٠٤"] },
];

const detectiveCases = [
  {
    clues: ["عدد من ست منازل", "رقم عشرات الألوف هو ٣"],
    suspects: ["٣٤٥٬٦٧٨", "٤٣٠٬٢٠٥", "٤٥٦٬٧٩٨"],
    answer: "٤٣٠٬٢٠٥",
    explanation: "هو عدد من ست منازل، ورقم عشرات الألوف فيه ٣.",
  },
  {
    clues: ["العدد أكبر من ٤٥٠٬٠٠٠", "رقم العشرات هو ٩"],
    suspects: ["٤٥٦٬٧٨٩", "٤٥٦٬٧٩٨", "٤٥٦٬٨٧٩"],
    answer: "٤٥٦٬٧٩٨",
    explanation: "يتجاوز ٤٥٠٬٠٠٠ ورقم العشرات فيه ٩.",
  },
  {
    clues: ["العدد أقل من ٥٠٠٬٠٠٠", "العدد زوجي"],
    suspects: ["٤٣٠٬٢٠٥", "٤٥٦٬٧٩٨", "٤٥٦٬٧٨٩"],
    answer: "٤٥٦٬٧٩٨",
    explanation: "هو أقل من ٥٠٠٬٠٠٠ وآحاده ٨، لذلك هو زوجي.",
  },
];

const gameDetails = {
  "u1-l2": ["مصعد القيم المنزلية", "🏢", "اصعدوا إلى الطابق الذي يشغله الرقم المحدد."],
  "u1-l3": ["شفرة المدينة الكبرى", "🌆", "ركّبوا العدد باختيار قيم المنازل من الأكبر إلى الأصغر."],
  "u1-l4": ["شبكة أبراج المنازل", "🔌", "أوصلوا كل رقم في العدد بقيمته المنزلية."],
  "u1-l5": ["سباق ترتيب المدن", "🏁", "رتّبوا المدن العددية من الأصغر إلى الأكبر."],
  "u1-l6": ["ملفات محققي الأعداد", "🕵️", "حلّوا ملفات المراجعة بجمع الأدلة العددية."],
};

function arabicNumber(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function MissionFrame({ lesson, phase, round, total, feedback, onStart, onRestart, children }) {
  const reduceMotion = useReducedMotion();
  const [title, icon, instruction] = gameDetails[lesson.id];

  return (
    <section className={`g4-u1-game g4-u1-game-${lesson.id}`} aria-labelledby="g4-u1-title">
      <header className="g4-u1-header">
        <div>
          <p>الأعداد الكبيرة · مهمة أركيد</p>
          <h2 id="g4-u1-title">{title}</h2>
          <span>{instruction}</span>
        </div>
        <span className="g4-u1-icon" aria-hidden="true">{icon}</span>
      </header>

      {phase === "intro" && (
        <motion.div
          className="g4-u1-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span aria-hidden="true">{icon}</span>
          <div>
            <p>تحدي جديد</p>
            <h3>{lesson.title}</h3>
            <button type="button" className="g4-u1-button" onClick={onStart}>ابدؤوا المهمة <span aria-hidden="true">←</span></button>
          </div>
        </motion.div>
      )}

      {phase === "playing" && (
        <div className="g4-u1-board">
          <div className="g4-u1-progress">
            <span>المحطة {arabicNumber(round)} من {arabicNumber(total)}</span>
            <div role="progressbar" aria-label="تقدم اللعبة" aria-valuemin={0} aria-valuemax={total} aria-valuenow={round}>
              <span style={{ width: `${(round / total) * 100}%` }} />
            </div>
          </div>
          {children}
          <p className="g4-u1-feedback" role="status" aria-live="polite">{feedback}</p>
        </div>
      )}

      {phase === "won" && (
        <motion.div
          className="g4-u1-won"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true">🏆</span>
          <p>أُنجز التحدي</p>
          <h3>{title}</h3>
          <p>{feedback}</p>
          <button type="button" className="g4-u1-button" onClick={onRestart}>أعيدوا اللعب <span aria-hidden="true">↻</span></button>
          <SuccessEffects showStar showConfetti />
        </motion.div>
      )}
    </section>
  );
}

function PlaceValueElevator({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState("افحصوا ترتيب الأرقام قبل اختيار الطابق.");
  const round = placeRounds[roundIndex];
  const numberDigits = round.number.replace(/[٬,]/g, "");

  function start() {
    setRoundIndex(0);
    setSolved(false);
    setFeedback("افحصوا ترتيب الأرقام قبل اختيار الطابق.");
    setPhase("playing");
  }

  function choosePlace(index) {
    if (solved) return;
    if (index !== round.place) {
      setFeedback("هذا طابق آخر. ابدأوا من منزلة الرقم الأول ثم تحركوا يميناً.");
      return;
    }
    setSolved(true);
    setFeedback(`أحسنتم! الرقم ${round.digit} في منزلة ${placeNames[round.place]}، وقيمته ${round.value}.`);
    if (roundIndex === placeRounds.length - 1) setPhase("won");
  }

  function next() {
    setRoundIndex((index) => index + 1);
    setSolved(false);
    setFeedback("عدد جديد وصل إلى المصعد. حدّدوا طابق الرقم الملوّن.");
  }

  return (
    <MissionFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={placeRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u1-question">أي طابق يسكنه الرقم <strong>{round.digit}</strong> في العدد <bdi>{round.number}</bdi>؟</p>
      <div className="g4-u1-elevator">
        {placeNames.map((place, index) => (
          <button
            type="button"
            key={place}
            className={`g4-u1-floor${solved && index === round.place ? " is-correct" : ""}`}
            onClick={() => choosePlace(index)}
            disabled={solved}
            aria-label={`${place}: ${numberDigits[index]}`}
          >
            <span>{place}</span>
            <strong>{numberDigits[index]}</strong>
          </button>
        ))}
      </div>
      {solved && roundIndex < placeRounds.length - 1 && <button type="button" className="g4-u1-button" onClick={next}>اصعدوا للعدد التالي ←</button>}
    </MissionFrame>
  );
}

function ExpandedNumberForge({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [feedback, setFeedback] = useState("ابدؤوا بأكبر قيمة منزلية.");
  const round = expandedRounds[roundIndex];
  const expectedTerm = round.order[selected.length];

  function start() {
    setRoundIndex(0);
    setSelected([]);
    setFeedback("ابدؤوا بأكبر قيمة منزلية.");
    setPhase("playing");
  }

  function selectTerm(term) {
    if (selected.includes(term)) return;
    if (term !== expectedTerm) {
      setFeedback("هذا الجزء لا يأتي في هذه الخانة. قارنوا قيمة منازله بالجزء الأكبر المتبقي.");
      return;
    }
    const next = [...selected, term];
    setSelected(next);
    if (next.length === round.order.length) {
      setFeedback(`اكتمل التركيب: ${round.number}.`);
      if (roundIndex === expandedRounds.length - 1) setPhase("won");
    } else {
      setFeedback("وُضع الجزء في مكانه! اختاروا قيمة المنزلة التالية.");
    }
  }

  function next() {
    setRoundIndex((index) => index + 1);
    setSelected([]);
    setFeedback("عدد جديد ينتظر التركيب. ابدؤوا بأكبر قيمة.");
  }

  return (
    <MissionFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={expandedRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u1-question">ابنوا العدد <strong>{round.number}</strong> باختيار أجزائه من الأكبر إلى الأصغر.</p>
      <div className="g4-u1-slots" aria-label="قيم المنازل المرتبة">
        {round.order.map((term, index) => <span className={index < selected.length ? "is-filled" : ""} key={`${term}-${index}`}>{selected[index] || "؟"}</span>)}
      </div>
      <div className="g4-u1-term-tray" role="group" aria-label="قطع القيمة المنزلية">
        {round.terms.map((term) => (
          <button type="button" key={term} disabled={selected.includes(term)} onClick={() => selectTerm(term)}>{term}</button>
        ))}
      </div>
      {selected.length === round.order.length && roundIndex < expandedRounds.length - 1 && <button type="button" className="g4-u1-button" onClick={next}>ركّبوا العدد التالي ←</button>}
    </MissionFrame>
  );
}

function PlaceValueConnections({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState([]);
  const [feedback, setFeedback] = useState("اختاروا بطاقة رقم، ثم أوصلوها بقيمتها.");
  const rightCards = [...placePairs].reverse();

  function start() {
    setMatched([]);
    setSelected(null);
    setFeedback("اختاروا بطاقة رقم، ثم أوصلوها بقيمتها.");
    setPhase("playing");
  }

  function makeConnection(leftIndex, rightIndex) {
    if (placePairs[leftIndex]?.right !== rightCards[rightIndex]?.right) {
      setSelected(null);
      setFeedback("انقطع السلك! قارنوا الرقم المحدد بمنزلته ثم حاولوا مجدداً.");
      return;
    }
    const next = [...matched, leftIndex];
    setMatched(next);
    setSelected(null);
    if (next.length === placePairs.length) {
      setFeedback("اكتملت الدائرة؛ وصلتم الأرقام بقيمها المنزلية الصحيحة!");
      setPhase("won");
    } else {
      setFeedback("اتصال صحيح! أكملوا توصيل بقية الدوائر.");
    }
  }

  function selectLeft(index) {
    if (selected?.side === "right") {
      makeConnection(index, selected.index);
      return;
    }
    setSelected({ side: "left", index });
    setFeedback("اختيرت بطاقة الرقم؛ أوصلوها بالقيمة المناسبة.");
  }

  function selectRight(index) {
    if (selected?.side === "left") {
      makeConnection(selected.index, index);
      return;
    }
    setSelected({ side: "right", index });
    setFeedback("اختيرت القيمة. الآن اختاروا الرقم الذي تمثل قيمته.");
  }

  return (
    <MissionFrame lesson={lesson} phase={phase} round={matched.length + 1} total={placePairs.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u1-question">أوصلوا كل بطاقة بالقيمة التي تمثلها.</p>
      <div className="g4-u1-connect-board">
        <div role="group" aria-label="الأرقام والمنازل">
          <h3>الرقم في العدد</h3>
          {placePairs.map((pair, index) => (
            <button
              type="button"
              key={pair.left}
              className={`g4-u1-connect-card${selected?.side === "left" && selected.index === index ? " is-selected" : ""}${matched.includes(index) ? " is-matched" : ""}`}
              disabled={matched.includes(index)}
              onClick={() => selectLeft(index)}
            >
              <span aria-hidden="true">●</span>{pair.left}
            </button>
          ))}
        </div>
        <div role="group" aria-label="قيم المنازل">
          <h3>قيمة الرقم</h3>
          {rightCards.map((pair, index) => {
            const leftIndex = placePairs.findIndex((item) => item.right === pair.right);
            return (
              <button
                type="button"
                key={pair.right}
                className={`g4-u1-connect-card${selected?.side === "right" && selected.index === index ? " is-selected" : ""}${matched.includes(leftIndex) ? " is-matched" : ""}`}
                disabled={matched.includes(leftIndex)}
                onClick={() => selectRight(index)}
              >
                {pair.right}<span aria-hidden="true">●</span>
              </button>
            );
          })}
        </div>
      </div>
    </MissionFrame>
  );
}

function NumberOrderRace({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [ordered, setOrdered] = useState([]);
  const [feedback, setFeedback] = useState("اختاروا المدينة الأصغر لتبدأوا السباق.");
  const round = orderingRounds[roundIndex];
  const nextValue = round.order[ordered.length];

  function start() {
    setRoundIndex(0);
    setOrdered([]);
    setFeedback("اختاروا المدينة الأصغر لتبدأوا السباق.");
    setPhase("playing");
  }

  function choose(value) {
    if (ordered.includes(value)) return;
    if (value !== nextValue) {
      setFeedback("هذا العدد لا يسبق البقية. قارنوا المنازل من اليسار إلى اليمين.");
      return;
    }
    const next = [...ordered, value];
    setOrdered(next);
    if (next.length === round.order.length) {
      setFeedback("ترتيب ممتاز! وصلت الأعداد إلى خط النهاية بالترتيب الصحيح.");
      if (roundIndex === orderingRounds.length - 1) setPhase("won");
    } else {
      setFeedback("اختيار صحيح! ابحثوا الآن عن أصغر عدد متبقٍ.");
    }
  }

  function next() {
    setRoundIndex((index) => index + 1);
    setOrdered([]);
    setFeedback("انطلقت جولة جديدة؛ رتّبوا أعدادها تصاعدياً.");
  }

  return (
    <MissionFrame lesson={lesson} phase={phase} round={roundIndex + 1} total={orderingRounds.length} feedback={feedback} onStart={start} onRestart={start}>
      <p className="g4-u1-question">اختاروا الأعداد بالترتيب من الأصغر إلى الأكبر.</p>
      <div className="g4-u1-race-track" aria-label="خط الوصول">
        {ordered.map((value, index) => <span key={value}>{arabicNumber(index + 1)} · {value}</span>)}
        {!ordered.length && <span>خط البداية ←</span>}
      </div>
      <div className="g4-u1-racers" role="group" aria-label="الأعداد المتسابقة">
        {round.values.map((value) => (
          <button type="button" key={value} disabled={ordered.includes(value)} onClick={() => choose(value)}>
            <span aria-hidden="true">🚙</span><strong>{value}</strong>
          </button>
        ))}
      </div>
      {ordered.length === round.order.length && roundIndex < orderingRounds.length - 1 && <button type="button" className="g4-u1-button" onClick={next}>ابدؤوا الجولة التالية ←</button>}
    </MissionFrame>
  );
}

function NumberDetective({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [caseIndex, setCaseIndex] = useState(0);
  const [feedback, setFeedback] = useState("اقرؤوا الدليلين قبل اختيار العدد.");
  const [solved, setSolved] = useState(false);
  const currentCase = detectiveCases[caseIndex];

  function start() {
    setCaseIndex(0);
    setSolved(false);
    setFeedback("اقرؤوا الدليلين قبل اختيار العدد.");
    setPhase("playing");
  }

  function investigate(value) {
    if (solved) return;
    if (value !== currentCase.answer) {
      setFeedback("هذا الملف لا يطابق جميع الأدلة. افحصوا عدد المنازل والرقم المحدد.");
      return;
    }
    setSolved(true);
    setFeedback(`حل صحيح! ${currentCase.explanation}`);
    if (caseIndex === detectiveCases.length - 1) setPhase("won");
  }

  function next() {
    setCaseIndex((index) => index + 1);
    setSolved(false);
    setFeedback("ملف جديد وصل إلى المكتب. افحصوا الدليلين معاً.");
  }

  return (
    <MissionFrame lesson={lesson} phase={phase} round={caseIndex + 1} total={detectiveCases.length} feedback={feedback} onStart={start} onRestart={start}>
      <div className="g4-u1-clues">
        <p>الأدلة السرية</p>
        {currentCase.clues.map((clue) => <span key={clue}>🔎 {clue}</span>)}
      </div>
      <div className="g4-u1-suspects" role="group" aria-label="الأعداد المشتبه بها">
        {currentCase.suspects.map((suspect) => (
          <button type="button" key={suspect} onClick={() => investigate(suspect)} disabled={solved}>
            <span aria-hidden="true">🗂️</span><strong>{suspect}</strong>
          </button>
        ))}
      </div>
      {solved && caseIndex < detectiveCases.length - 1 && <button type="button" className="g4-u1-button" onClick={next}>افتحوا الملف التالي ←</button>}
    </MissionFrame>
  );
}

export default function GradeFourUnitOneArcade({ lesson }) {
  switch (lesson.id) {
    case "u1-l2":
      return <PlaceValueElevator lesson={lesson} />;
    case "u1-l3":
      return <ExpandedNumberForge lesson={lesson} />;
    case "u1-l4":
      return <PlaceValueConnections lesson={lesson} />;
    case "u1-l5":
      return <NumberOrderRace lesson={lesson} />;
    case "u1-l6":
      return <NumberDetective lesson={lesson} />;
    default:
      return null;
  }
}

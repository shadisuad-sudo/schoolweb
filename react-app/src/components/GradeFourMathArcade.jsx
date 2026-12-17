import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import GradeFourArcadeQuest from "./GradeFourArcadeQuest.jsx";
import { gradeFourArcadeMissions } from "./gradeFourArcadeMissions.js";
import "./GradeFourMathArcade.css";

const missions = {
  "u2-l2": ["نهر الجمع الهادئ", "🌊", "keypad", "احسبوا المجموع وأدخلوا الرمز الذي يفتح الجسر."],
  "u2-l3": ["محطة حمل الطاقة", "⚡", "keypad", "أعيدوا الطاقة إلى المحطة بإيجاد ناتج الجمع."],
  "u2-l4": ["مسار الطرح السريع", "🛤️", "keypad", "احسبوا الفرق لتوجيه العربة إلى المحطة الصحيحة."],
  "u2-l5": ["رافعة الاستلاف", "🏗️", "keypad", "أدخلوا ناتج الطرح لتشغيل رافعة الأعداد."],
  "u2-l6": ["مدرج التقريب", "🛫", "sort", "افحصوا الخيارات وحددوا كل تقدير يحقق قاعدة التقريب."],
  "u2-l7": ["سوق الملايين", "🏪", "matching", "طابقوا كل مسألة مع ناتجها أو تقريبها."],
  "u3-l2": ["روبوت المصفوفات", "🤖", "choice", "وجّهوا الروبوت إلى ناتج الضرب الصحيح."],
  "u3-l3": ["مصنع الضرب العملاق", "🏭", "keypad", "شغّلوا خطوط المصنع بحساب حاصل الضرب."],
  "u3-l4": ["محطة توزيع الحصص", "🧺", "keypad", "أدخلوا ناتج التوزيع المتساوي."],
  "u3-l5": ["جزيرة الباقي", "🏝️", "choice", "اختاروا القسمة التي تصف المجموعات والباقي."],
  "u3-l6": ["سباق العمليات", "🏁", "matching", "طابقوا كل عملية مع ناتجها لتكملوا السباق."],
  "u4-l2": ["مرآة الكسور", "🪞", "matching", "ابحثوا عن كل كسر له المقدار نفسه."],
  "u4-l3": ["ميزان شرائح الكسر", "⚖️", "sort", "صنّفوا المقارنات بحسب الكسر الأكبر."],
  "u4-l4": ["مطبخ فطيرة الكسور", "🥧", "choice", "اختاروا القطع التي تكوّن ناتج العملية."],
  "u4-l5": ["بوابة العدد الكسري", "🚪", "choice", "حوّلوا الكسر غير الفعلي وافتحوا البوابة."],
  "u4-l6": ["سوق الأعداد الكسرية", "🛒", "choice", "اختاروا الناتج الصحيح لمزج الكميات الكسرية."],
  "u4-l7": ["متحف الكسور", "🏛️", "matching", "طابقوا المسائل مع الكسور والأعداد الكسرية."],
  "u5-l2": ["جسر الخطوط الذكية", "🌉", "matching", "طابقوا وصف كل خطين بعلاقتهما الهندسية."],
  "u5-l3": ["قرص الزوايا الدوّار", "🎡", "choice", "اقرؤوا قياس الزاوية واختاروا درجتها."],
  "u5-l4": ["قاذف زوايا المثلث", "🔺", "choice", "أكملوا قاعدة المثلث باختيار مجموع زواياه."],
  "u5-l5": ["معرض الأشكال", "🖼️", "matching", "صلوا كل مفهوم هندسي بوصفه."],
  "u6-l2": ["دفتر إشارات الرحّالة", "📋", "matching", "طابقوا علامات العدّ مع دلالات البيانات."],
  "u6-l3": ["مصعد الأعمدة البياني", "📊", "keypad", "اقرؤوا ارتفاع العمود واكتبوا القيمة."],
  "u6-l4": ["مركز بيانات القرية", "🗂️", "matching", "اختاروا أداة التمثيل المناسبة لكل وظيفة."],
  "u8-l2": ["ورشة صفوف الضرب", "🧰", "keypad", "أدخلوا حاصل الضرب لإكمال مصفوفة الورشة."],
  "u8-l3": ["صاروخ النواتج", "🚀", "keypad", "احسبوا الناتج وأطلقوا الصاروخ إلى مداره."],
  "u8-l4": ["قفل القسمة المزدوج", "🔐", "keypad", "اكتشفوا خارج القسمة لفتح القفل."],
  "u8-l5": ["خط فرز نواتج القسمة", "📦", "keypad", "أدخلوا خارج القسمة الصحيح لتوجيه الشحنة."],
  "u8-l6": ["مختبر الضرب والقسمة", "🧪", "matching", "طابقوا كل عملية في المختبر مع ناتجها."],
  "u9-l2": ["مكتبة الأعشار", "📚", "matching", "طابقوا الكسر العشري مع طريقة قراءته."],
  "u9-l3": ["مرصد الفاصلة", "🔭", "matching", "أوصلوا كل كسر عشري بكتابته العددية."],
  "u9-l4": ["قارب جمع الأعشار", "⛵", "choice", "اجمعوا الأجزاء المتساوية لتصلوا إلى الناتج."],
  "u9-l5": ["شلال طرح الأعشار", "💧", "choice", "اطرحوا الأجزاء العشرية للوصول إلى الضفة."],
  "u9-l6": ["متجر الأعداد العشرية", "🏬", "keypad", "احسبوا المبلغ العشري وأدخلوا الناتج."],
  "u9-l7": ["مضمار طرح الفواصل", "🏎️", "keypad", "أدخلوا الفرق العشري للفوز باللفة."],
  "u9-l8": ["سباق الأعداد العشرية", "🏁", "sort", "صنّفوا القيم لتحديد العدد الأكبر."],
  "u9-l9": ["قبة مراجعة الكسور العشرية", "🌐", "matching", "طابقوا التمارين مع الأعداد العشرية ونواتجها."],
  "u10-l2": ["بنّاء المربعات", "🧱", "matching", "طابقوا خصائص المربع مع وصفها."],
  "u10-l3": ["سياج الحديقة المربّع", "🌳", "choice", "احسبوا طول السياج حول المربع."],
  "u10-l4": ["استوديو المستطيلات", "📐", "matching", "أوصلوا خاصية كل مستطيل بوصفها."],
  "u10-l5": ["حديقة المحيط المستطيل", "🌷", "choice", "اختاروا طول السياج حول الحديقة."],
  "u10-l6": ["حافلة تحويل الوحدات", "🚌", "keypad", "حوّلوا القياس لتصل الحافلة إلى وجهتها."],
  "u10-l7": ["صندوق الحجم السحري", "🎁", "choice", "احسبوا مكعبات التعبئة داخل الصندوق."],
  "u10-l8": ["معرض القياس والهندسة", "🏛️", "matching", "طابقوا الأشكال والقياسات بالنواتج."],
  "u11-l2": ["عجلة التجارب", "🎡", "matching", "طابقوا كل تجربة بنتيجة يمكن أن تظهر."],
  "u11-l3": ["ميزان الفرص", "⚖️", "choice", "حدّدوا وصف فرصة وقوع الحدث."],
  "u11-l4": ["مهرجان الاحتمالات", "🎪", "matching", "طابقوا مفاهيم الاحتمال بأمثلتها."],
};

const digits = "٠١٢٣٤٥٦٧٨٩";

function toArabicDigits(value) {
  return String(value ?? "").replace(/\d/g, (digit) => digits[Number(digit)]);
}

function normalizeAnswer(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, (digit) => String(digits.indexOf(digit)))
    .replace(/[٬,]/g, "")
    .replace(/[٫]/g, ".")
    .replace(/\s+/g, "")
    .trim()
    .toLowerCase();
}

function Progress({ current, total, label }) {
  return (
    <div className="g4-arcade-progress">
      <span>{label}</span>
      <span>{toArabicDigits(current)} / {toArabicDigits(total)}</span>
      <div role="progressbar" aria-label="تقدم اللعبة" aria-valuemin={0} aria-valuemax={total} aria-valuenow={current}>
        <span style={{ width: `${(current / total) * 100}%` }} />
      </div>
    </div>
  );
}

export default function GradeFourMathArcade({ lesson }) {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [feedback, setFeedback] = useState("");
  const [matched, setMatched] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [sorted, setSorted] = useState({});
  const [answer, setAnswer] = useState("");
  const mission = missions[lesson.id];
  const game = lesson.game || {};
  const options = (game.options || (game.correct ? [game.correct] : [])).map(String);
  const pairs = game.pairs || [];
  const [, icon, mode, instruction] = mission || ["تحدي الفصل", "🎮", "choice", "حلوا تحدي الدرس."];
  const title = mission?.[0] || `تحدي ${lesson.title}`;
  const palette = `g4-arcade-theme-${lesson.id.split("-")[0]}`;
  const rightItems = [...pairs].reverse();
  const currentSortIndex = options.findIndex((_, index) => !Object.hasOwn(sorted, index));
  const plannedMission = gradeFourArcadeMissions[lesson.id];

  if (plannedMission) {
    return <GradeFourArcadeQuest lesson={lesson} mission={plannedMission} />;
  }

  function startGame() {
    setPhase("playing");
    setFeedback("كل محاولة تقرّبكم من الحل؛ خذوا وقتكم وافحصوا الدليل.");
    setMatched([]);
    setSelectedLeft(null);
    setSorted({});
    setAnswer("");
  }

  function win(message) {
    setFeedback(message);
    setPhase("won");
  }

  function chooseOption(option) {
    if (normalizeAnswer(option) === normalizeAnswer(game.correct)) {
      win(`إجابة موفّقة! ${game.equation || game.prompt || lesson.title} — الحل: ${option}`);
    } else {
      setFeedback(`هذه البطاقة لا تحقق المطلوب بعد. ${game.prompt || "راجعوا السؤال وحاولوا مرة أخرى."}`);
    }
  }

  function classifyOption(index, belongs) {
    const correct = normalizeAnswer(options[index]) === normalizeAnswer(game.correct);
    if (correct !== belongs) {
      setFeedback("التصنيف غير صحيح بعد؛ راجعوا المسألة وافحصوا هذه البطاقة مرة أخرى.");
      return;
    }
    const next = { ...sorted, [index]: belongs };
    setSorted(next);
    const count = Object.keys(next).length;
    if (count === options.length) {
      win("أحسنتم! صنّفتم جميع البطاقات وفق المطلوب.");
    } else {
      setFeedback(`تصنيف صحيح! بقيت ${toArabicDigits(options.length - count)} بطاقات.`);
    }
  }

  function matchRight(rightIndex) {
    if (selectedLeft === null) {
      setFeedback("اختاروا أولاً بطاقة من العمود الأول.");
      return;
    }
    const leftPair = pairs[selectedLeft];
    const rightPair = rightItems[rightIndex];
    if (leftPair?.right !== rightPair?.right) {
      setFeedback("ليست المطابقة الصحيحة بعد؛ جرّبوا بطاقة أخرى.");
      setSelectedLeft(null);
      return;
    }
    const next = [...matched, selectedLeft];
    setMatched(next);
    setSelectedLeft(null);
    if (next.length === pairs.length) {
      win("رائع! اكتملت كل المطابقات ونجحت المهمة.");
    } else {
      setFeedback("مطابقة صحيحة! تابعوا البحث عن بقية الأزواج.");
    }
  }

  function submitAnswer(event) {
    event.preventDefault();
    if (normalizeAnswer(answer) === normalizeAnswer(game.correct)) {
      win(`أحسنتم! أدخلتم الناتج الصحيح: ${game.correct}.`);
    } else {
      setFeedback("لم يفتح القفل بعد. أعدوا الحساب وتحققوا من ترتيب الأرقام.");
    }
  }

  return (
    <section className={`g4-arcade ${palette}`} aria-labelledby="g4-arcade-title">
      <header className="g4-arcade-header">
        <div>
          <p className="g4-arcade-kicker">{lesson.unitTitle || "مغامرة رياضية"} · مهمة أركيد</p>
          <h2 id="g4-arcade-title">{title}</h2>
          <p>{instruction}</p>
        </div>
        <span className="g4-arcade-icon" aria-hidden="true">{icon}</span>
      </header>

      {phase === "intro" && (
        <motion.div
          className="g4-arcade-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span aria-hidden="true">{icon}</span>
          <div>
            <p className="g4-arcade-kicker">مهمة جديدة</p>
            <h3>{lesson.title}</h3>
            <p>{game.prompt || "اقرؤوا التحدي بعناية واستخدموا ما تعلمتموه في هذا الدرس."}</p>
            <button type="button" className="g4-arcade-button" onClick={startGame}>ابدؤوا المهمة <span aria-hidden="true">←</span></button>
          </div>
        </motion.div>
      )}

      {phase === "playing" && (
        <div className={`g4-arcade-board g4-arcade-mode-${mode}`}>
          {mode === "matching" && pairs.length > 0 ? (
            <>
              <Progress current={matched.length} total={pairs.length} label="أزواج مكتملة" />
              <p className="g4-arcade-question">{game.prompt || "طابقوا عناصر اللوحتين."}</p>
              <div className="g4-arcade-match-grid">
                <div role="group" aria-label={game.leftLabel || "البطاقات الأولى"}>
                  <h3>{game.leftLabel || "البطاقات الأولى"}</h3>
                  {pairs.map((pair, index) => (
                    <button
                      type="button"
                      key={`${pair.left}-${index}`}
                      className={`g4-arcade-card${selectedLeft === index ? " is-selected" : ""}${matched.includes(index) ? " is-matched" : ""}`}
                      disabled={matched.includes(index)}
                      aria-pressed={selectedLeft === index}
                      onClick={() => {
                        setSelectedLeft(index);
                        setFeedback("اختيرت البطاقة؛ ابحثوا عن ما يطابقها.");
                      }}
                    >
                      {pair.left}
                    </button>
                  ))}
                </div>
                <div role="group" aria-label={game.rightLabel || "البطاقات المطابقة"}>
                  <h3>{game.rightLabel || "البطاقات المطابقة"}</h3>
                  {rightItems.map((pair, index) => {
                    const leftIndex = pairs.findIndex((item) => item.right === pair.right);
                    return (
                      <button
                        type="button"
                        key={`${pair.right}-${index}`}
                        className={`g4-arcade-card${matched.includes(leftIndex) ? " is-matched" : ""}`}
                        disabled={matched.includes(leftIndex)}
                        onClick={() => matchRight(index)}
                      >
                        {pair.right}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : mode === "keypad" ? (
            <form className="g4-arcade-keypad" onSubmit={submitAnswer}>
              <p className="g4-arcade-question">{game.equation || game.prompt || lesson.title}</p>
              <label htmlFor={`answer-${lesson.id}`}>أدخلوا الإجابة</label>
              <input
                id={`answer-${lesson.id}`}
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                inputMode="decimal"
                autoComplete="off"
                maxLength={40}
                aria-describedby={`feedback-${lesson.id}`}
              />
              <button type="submit" className="g4-arcade-button" disabled={!answer.trim()}>تحققوا من الرمز <span aria-hidden="true">🔓</span></button>
            </form>
          ) : mode === "sort" && options.length > 0 ? (
            <>
              <Progress current={Object.keys(sorted).length} total={options.length} label="بطاقات صُنّفت" />
              <p className="g4-arcade-question">{game.equation || game.prompt || lesson.title}</p>
              <div className="g4-arcade-sort-card" aria-live="polite">
                <span>البطاقة {toArabicDigits(currentSortIndex + 1)} من {toArabicDigits(options.length)}</span>
                <strong>{options[currentSortIndex]}</strong>
                <p>هل تحقق البطاقة المطلوب في السؤال؟</p>
                <div>
                  <button type="button" className="g4-arcade-button" onClick={() => classifyOption(currentSortIndex, true)}>نعم، أختارها <span aria-hidden="true">✓</span></button>
                  <button type="button" className="g4-arcade-button is-secondary" onClick={() => classifyOption(currentSortIndex, false)}>لا، أستبعدها <span aria-hidden="true">↗</span></button>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="g4-arcade-question">{game.equation || game.prompt || lesson.title}</p>
              <div className="g4-arcade-choice-grid" role="group" aria-label="اختاروا الإجابة">
                {options.map((option, index) => (
                  <motion.button
                    type="button"
                    key={`${option}-${index}`}
                    className="g4-arcade-choice"
                    whileHover={reduceMotion ? undefined : { y: -4 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => chooseOption(option)}
                  >
                    <span aria-hidden="true">{["🎯", "✨", "🧩"][index % 3]}</span>
                    <strong>{option}</strong>
                  </motion.button>
                ))}
              </div>
            </>
          )}
          <p id={`feedback-${lesson.id}`} className="g4-arcade-feedback" role="status" aria-live="polite">{feedback}</p>
        </div>
      )}

      {phase === "won" && (
        <motion.div
          className="g4-arcade-won"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true">🏆</span>
          <p className="g4-arcade-kicker">اكتملت المهمة</p>
          <h3>{title}</h3>
          <p>{feedback}</p>
          <button type="button" className="g4-arcade-button" onClick={startGame}>أعيدوا اللعب <span aria-hidden="true">↻</span></button>
          <SuccessEffects showStar showConfetti />
        </motion.div>
      )}
    </section>
  );
}

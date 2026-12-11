import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const arabicDigits = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
const normalize = (value) => String(value ?? "").replace(/[٠-٩]/g, (digit) => arabicDigits[digit]).trim();

function useGameDrag(onDrop) {
  const activeDrag = useRef(null);
  const ignoreClickUntil = useRef(0);
  const [selectedId, setSelectedId] = useState(null);
  const [draggingId, setDraggingId] = useState(null);

  const sourceProps = (id, disabled = false) => ({
    "data-drag-source": id,
    className: `drag-source${selectedId === id ? " is-selected" : ""}${draggingId === id ? " is-dragging" : ""}`,
    "aria-pressed": selectedId === id,
    onPointerDown(event) {
      if (disabled || event.button !== 0) return;
      event.preventDefault();
      activeDrag.current = { id, element: event.currentTarget, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
      setSelectedId(null);
      setDraggingId(id);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event) {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag.element.style.transform = `translate3d(${event.clientX - drag.x}px, ${event.clientY - drag.y}px, 0) scale(1.05)`;
    },
    onPointerUp(event) {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const zone = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-drop-zone]");
      drag.element.style.transform = "";
      activeDrag.current = null;
      setDraggingId(null);
      ignoreClickUntil.current = performance.now() + 350;
      if (zone) {
        onDrop(id, zone.dataset.dropZone);
        setSelectedId(null);
      } else {
        setSelectedId(id);
      }
    },
    onPointerCancel(event) {
      if (activeDrag.current?.pointerId !== event.pointerId) return;
      activeDrag.current.element.style.transform = "";
      activeDrag.current = null;
      setDraggingId(null);
      setSelectedId(id);
    },
    onClick() {
      if (performance.now() < ignoreClickUntil.current) return;
      setSelectedId((current) => current === id ? null : id);
    },
    onKeyDown(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setSelectedId(id);
      }
    },
    tabIndex: disabled ? -1 : 0,
    "aria-disabled": disabled,
    disabled: disabled || undefined,
  });

  const zoneProps = (id) => ({
    "data-drop-zone": id,
    className: `drop-zone${selectedId ? " can-drop" : ""}`,
    role: "button",
    tabIndex: 0,
    onClick() {
      if (selectedId === null) return;
      onDrop(selectedId, id);
      setSelectedId(null);
    },
    onKeyDown(event) {
      if ((event.key === "Enter" || event.key === " ") && selectedId !== null) {
        event.preventDefault();
        onDrop(selectedId, id);
        setSelectedId(null);
      }
    },
  });

  return { sourceProps, zoneProps };
}

function Feedback({ message, success }) {
  return (
    <AnimatePresence mode="wait">
      {message && (
        <motion.p
          key={message}
          className={`game-feedback ${success ? "is-success" : "is-hint"}`}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
        >
          {success ? "✓ " : "✦ "}{message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function GameShell({ lesson, children, message, success }) {
  return (
    <motion.div
      className="game-card"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.24 }}
    >
      <div className="game-heading">
        <span className="game-sparkle" aria-hidden="true">✦</span>
        <div>
          <h2>{lesson.game.title}</h2>
          <p>{lesson.game.prompt}</p>
        </div>
      </div>
      {children}
      <Feedback message={message} success={success} />
    </motion.div>
  );
}

export function CountingGame({ lesson }) {
  const game = lesson.game;
  const count = Number(game.displayCount ?? game.itemCount ?? game.count ?? normalize(game.correct)) || 1;
  const options = (game.options || [game.correct]).map(String);
  const [answer, setAnswer] = useState(null);
  const [message, setMessage] = useState("اسحب بطاقة العدد إلى السلة.");
  const [success, setSuccess] = useState(false);
  const drag = useGameDrag((value, zone) => {
    if (zone !== "count-answer") return;
    const correct = normalize(value) === normalize(game.correct);
    setAnswer(value);
    setSuccess(correct);
    setMessage(correct ? "أحسنت! عددت الأشياء بشكل صحيح." : "أعد العدّ ثم جرّب بطاقة أخرى.");
  });

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <div className="counting-stage">
        <motion.div className="counting-sky" aria-label={`${count} ${game.item || "أشياء"}`}>
          {Array.from({ length: Math.min(count, 20) }, (_, index) => (
            <motion.span
              key={index}
              className="counting-object"
              initial={{ scale: 0, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: index * 0.035, type: "spring", stiffness: 280 }}
            >
              {game.item || "⭐"}
            </motion.span>
          ))}
        </motion.div>
        <motion.button
          type="button"
          {...drag.zoneProps("count-answer")}
          className={`answer-basket drop-zone${drag.selectedId ? " can-drop" : ""}${success ? " is-success" : ""}`}
          aria-label="سلة الإجابة"
          whileTap={{ scale: 0.96 }}
        >
          <span aria-hidden="true">🧺</span>
          <strong>{answer ?? "ضع العدد هنا"}</strong>
        </motion.button>
      </div>
      <div className="choice-tray" aria-label="بطاقات الأعداد">
        {options.map((option, index) => (
          <motion.button
            type="button"
            key={`${option}-${index}`}
            {...drag.sourceProps(option)}
            className={`number-tile drag-source${drag.selectedId === option ? " is-selected" : ""}${drag.draggingId === option ? " is-dragging" : ""}`}
            whileTap={{ scale: 0.94 }}
          >
            {option}
          </motion.button>
        ))}
      </div>
    </GameShell>
  );
}

export function DragDropGame({ lesson }) {
  const game = lesson.game;
  const options = (game.options || [game.correct]).map(String);
  const [answer, setAnswer] = useState(null);
  const [message, setMessage] = useState("اسحب الإجابة المناسبة إلى منطقة الحل.");
  const [success, setSuccess] = useState(false);
  const drag = useGameDrag((value, zone) => {
    if (zone !== "operation-answer") return;
    const correct = normalize(value) === normalize(game.correct);
    setAnswer(value);
    setSuccess(correct);
    setMessage(correct ? "إجابة صحيحة! أكملت العملية." : "ليست هذه الإجابة؛ جرّب قطعة أخرى.");
  });

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <div className="operation-scene">
        <div className="equation-board">
          <span>{game.equation || `${game.leftCount ?? ""} ${game.operator || "+"} ${game.rightCount ?? ""} = ؟`}</span>
          <div className="equation-objects" aria-label="عناصر العملية">
            {Array.from({ length: Math.min(Number(game.leftCount || 0) + Number(game.rightCount || 0), 16) }, (_, index) => (
              <span key={index}>{game.item || "🔵"}</span>
            ))}
          </div>
        </div>
        <motion.div
          {...drag.zoneProps("operation-answer")}
          className={`answer-basket drop-zone${drag.selectedId ? " can-drop" : ""}${success ? " is-success" : ""}`}
          role="button"
          tabIndex={0}
          aria-label={game.target || "منطقة الإجابة"}
          whileTap={{ scale: 0.96 }}
        >
          <span aria-hidden="true">🧺</span>
          <strong>{answer ?? game.target ?? "ضع الناتج هنا"}</strong>
        </motion.div>
      </div>
      <div className="choice-tray" aria-label="قطع الإجابة">
        {options.map((option, index) => (
          <motion.button
            type="button"
            key={`${option}-${index}`}
            {...drag.sourceProps(option)}
            className={`number-tile drag-source${drag.selectedId === option ? " is-selected" : ""}${drag.draggingId === option ? " is-dragging" : ""}`}
            whileTap={{ scale: 0.94 }}
          >
            {option}
          </motion.button>
        ))}
      </div>
    </GameShell>
  );
}

export function MatchingGame({ lesson }) {
  const pairs = lesson.game.pairs || [];
  const rightItems = [...pairs].reverse();
  const [matched, setMatched] = useState([]);
  const [message, setMessage] = useState("اسحب كل مجموعة إلى العدد المطابق.");
  const [success, setSuccess] = useState(false);
  const drag = useGameDrag((source, zone) => {
    const leftIndex = Number(source.replace("left-", ""));
    const rightIndex = Number(zone.replace("right-", ""));
    if (!Number.isInteger(leftIndex) || !Number.isInteger(rightIndex)) return;
    const correct = normalize(pairs[leftIndex]?.right) === normalize(rightItems[rightIndex]?.right);
    if (!correct) {
      setMessage("هذا ليس الزوج المطابق؛ حاول مرة أخرى.");
      setSuccess(false);
      return;
    }
    const next = [...new Set([...matched, leftIndex])];
    setMatched(next);
    const complete = next.length === pairs.length;
    setSuccess(complete);
    setMessage(complete ? "أحسنت! طابقت كل الأزواج." : "تطابق صحيح! أكمل بقية الأزواج.");
  });

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <div className="matching-board">
        <div className="matching-column">
          <h3>{lesson.game.leftLabel || "اسحب من هنا"}</h3>
          {pairs.map((pair, index) => (
            <motion.button
              type="button"
              key={`left-${index}`}
              {...drag.sourceProps(`left-${index}`, matched.includes(index))}
              className={`match-card drag-source${matched.includes(index) ? " is-matched" : ""}${drag.selectedId === `left-${index}` ? " is-selected" : ""}${drag.draggingId === `left-${index}` ? " is-dragging" : ""}`}
              whileTap={{ scale: 0.96 }}
            >
              {pair.left}
            </motion.button>
          ))}
        </div>
        <span className="matching-connector" aria-hidden="true">↔</span>
        <div className="matching-column">
          <h3>{lesson.game.rightLabel || "طابق مع"}</h3>
          {rightItems.map((pair, index) => {
            const matchedIndex = pairs.findIndex((leftPair) => normalize(leftPair.right) === normalize(pair.right));
            const isMatched = matched.includes(matchedIndex);
            return (
              <motion.button
                type="button"
                key={`right-${index}`}
                {...drag.zoneProps(`right-${index}`)}
                className={`match-card drop-zone${isMatched ? " is-matched" : ""}${drag.selectedId ? " can-drop" : ""}`}
                disabled={isMatched}
                whileTap={{ scale: 0.96 }}
              >
                {pair.right}
              </motion.button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}

export function SortingGame({ lesson }) {
  const items = (lesson.game.items || lesson.game.pieces || []).map(String);
  const order = (lesson.game.order || items).map(String);
  const [placed, setPlaced] = useState([]);
  const [message, setMessage] = useState("اسحب الأعداد إلى الخانات من الأصغر إلى الأكبر.");
  const [success, setSuccess] = useState(false);
  const drag = useGameDrag((value, zone) => {
    if (!zone.startsWith("sort-")) return;
    const index = Number(zone.slice(5));
    if (placed.includes(index) || normalize(value) !== normalize(order[index])) {
      setSuccess(false);
      setMessage(placed.includes(index) ? "هذه الخانة اكتملت، اختر خانة أخرى." : "رتّب القيم ثم حاول من جديد.");
      return;
    }
    const next = [...placed, index];
    setPlaced(next);
    const complete = next.length === order.length;
    setSuccess(complete);
    setMessage(complete ? "أحسنت! اكتمل الترتيب الصحيح." : "مكان صحيح! تابع ترتيب البطاقات.");
  });

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <div className="sorting-slots">
        {order.map((value, index) => (
          <motion.div
            key={`slot-${index}`}
            {...drag.zoneProps(`sort-${index}`)}
            className={`sort-slot drop-zone${drag.selectedId ? " can-drop" : ""}${placed.includes(index) ? " is-filled" : ""}`}
            aria-label={`الخانة ${index + 1}`}
            layout
          >
            <small>{index + 1}</small>
            <strong>{placed.includes(index) ? value : "؟"}</strong>
          </motion.div>
        ))}
      </div>
      <div className="choice-tray" aria-label="بطاقات الترتيب">
        {items.map((item, index) => {
          const used = placed.some((slot) => normalize(order[slot]) === normalize(item));
          return (
            <motion.button
              type="button"
              key={`${item}-${index}`}
              {...drag.sourceProps(item, used)}
              className={`number-tile drag-source${used ? " is-matched" : ""}${drag.selectedId === item ? " is-selected" : ""}${drag.draggingId === item ? " is-dragging" : ""}`}
              whileTap={{ scale: 0.94 }}
            >
              {item}
            </motion.button>
          );
        })}
      </div>
    </GameShell>
  );
}

export default function GameEngine({ lesson }) {
  switch (lesson.gameType || lesson.game?.type) {
    case "counting":
      return <CountingGame lesson={lesson} />;
    case "drag-drop":
      return <DragDropGame lesson={lesson} />;
    case "matching":
      return <MatchingGame lesson={lesson} />;
    case "sorting":
      return <SortingGame lesson={lesson} />;
    default:
      return (
        <div className="game-card unsupported-game" role="status">
          <h2>اللعبة غير متاحة بعد</h2>
          <p>نوع اللعبة: {lesson.gameType || "غير محدد"}</p>
        </div>
      );
  }
}

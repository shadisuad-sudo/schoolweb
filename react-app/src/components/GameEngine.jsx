import { useState } from "react";
import { motion } from "framer-motion";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  pointerWithin,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import Character from "./Character.jsx";
import InteractiveStory from "./InteractiveStory.jsx";
import SuccessEffects from "./SuccessEffects.jsx";
import { getLessonCharacter } from "./lessonCharacter.js";
import AdventureGame from "./AdventureGame.jsx";
import LabGame from "./LabGame.jsx";

const arabicDigits = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
const normalize = (value) => String(value ?? "").replace(/[٠-٩]/g, (digit) => arabicDigits[digit]).trim();
function collisionDetection(args) {
  if (!args.pointerCoordinates) return closestCenter(args);
  const hits = pointerWithin(args);
  if (hits.length < 2) return hits;
  const hitIds = new Set(hits.map((hit) => hit.id));
  return closestCenter(args).filter((hit) => hitIds.has(hit.id)).slice(0, 1);
}

function DragContext({ onDrop, children }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragEnd={({ active, over }) => {
        if (over) onDrop(String(active.id), String(over.id), active.data.current || {});
      }}
    >
      {children}
    </DndContext>
  );
}

function DragSource({ id, data, className = "", children, disabled = false, ariaLabel }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(id),
    data,
    disabled,
  });

  return (
    <motion.button
      type="button"
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform) }}
      animate={isDragging
        ? { boxShadow: "0 12px 24px rgba(49, 69, 34, .24)", filter: "saturate(1.18)" }
        : { boxShadow: "0 3px 0 rgba(62, 84, 42, .08)", filter: "saturate(1)" }}
      transition={{ duration: 0.16 }}
      className={`${className}${isDragging ? " is-dragging" : ""}`}
      aria-label={ariaLabel}
      disabled={disabled}
      {...attributes}
      {...listeners}
    >
      {children}
    </motion.button>
  );
}

function DropTarget({ id, className = "", children, as = "div", ariaLabel, disabled = false, style }) {
  const { setNodeRef, isOver } = useDroppable({ id: String(id), disabled });
  const Component = as;

  return (
    <Component
      ref={setNodeRef}
      type={as === "button" ? "button" : undefined}
      role={as === "button" ? undefined : "button"}
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-disabled={disabled}
      className={`${className}${isOver ? " can-drop" : ""}`}
      disabled={disabled || undefined}
      style={style}
    >
      {children}
    </Component>
  );
}

function Feedback({ message, success }) {
  return (
    <motion.p
      key={message}
      className={`game-feedback ${success ? "is-success" : "is-hint"}`}
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {success ? "✓ " : "✦ "}{message}
    </motion.p>
  );
}

function GameShell({ lesson, children, message, success }) {
  const isPositive = success || /(تطابق صحيح|مكان صحيح|عود في مكانه|مبنى في مكانه الصحيح)/.test(message);
  const needsRetry = !isPositive && /(حاول|جرّب|جرب|ليس|ليست|الميزان مائل|طريق منحني|خانة أخرى|سلة أخرى)/.test(message);
  const characterName = getLessonCharacter(lesson.subject, lesson);
  const mood = isPositive ? "happy" : needsRetry ? "thinking" : "normal";

  return (
    <motion.div
      className={`game-card${isPositive ? " has-success" : ""}${needsRetry ? " has-retry" : ""}`}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{
        opacity: 1,
        scale: 1,
        ...(needsRetry ? { x: [0, -6, 6, -5, 5, 0] } : { x: 0 }),
      }}
      transition={{ duration: 0.24 }}
    >
      <div className="game-header-row">
        <div className="game-heading">
          <span className="game-sparkle" aria-hidden="true">✦</span>
          <div>
            <h2>{lesson.game.title}</h2>
            <p>{lesson.game.prompt}</p>
          </div>
        </div>
        <Character name={characterName} mood={mood} />
      </div>
      {children}
      <Feedback message={message} success={isPositive} />
      <SuccessEffects key={message} showStar={isPositive} showConfetti={success} />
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
  const handleDrop = (_activeId, zone, data) => {
    if (zone !== "count-answer") return;
    const value = String(data.value);
    const correct = normalize(value) === normalize(game.correct);
    setAnswer(value);
    setSuccess(correct);
    setMessage(correct ? "أحسنت! عددت الأشياء بشكل صحيح." : "أعد العدّ ثم جرّب بطاقة أخرى.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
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
          <DropTarget
            id="count-answer"
            as="button"
            className={`answer-basket drop-zone${success ? " is-success" : ""}`}
            ariaLabel="سلة الإجابة"
          >
            <span aria-hidden="true">🧺</span>
            <strong>{answer ?? "ضع العدد هنا"}</strong>
          </DropTarget>
        </div>
        <div className="choice-tray" aria-label="بطاقات الأعداد">
          {options.map((option, index) => (
            <DragSource
              key={`${option}-${index}`}
              id={`count-${index}`}
              data={{ value: option }}
              className="number-tile drag-source"
            >
              {option}
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

export function DragDropGame({ lesson }) {
  const game = lesson.game;
  const options = (game.options || [game.correct]).map(String);
  const objectCount = Number(game.visualCount ?? Number(game.leftCount || 0) + Number(game.rightCount || 0));
  const [answer, setAnswer] = useState(null);
  const [message, setMessage] = useState("اسحب الإجابة المناسبة إلى منطقة الحل.");
  const [success, setSuccess] = useState(false);
  const handleDrop = (_activeId, zone, data) => {
    if (zone !== "operation-answer") return;
    const value = String(data.value);
    const correct = normalize(value) === normalize(game.correct);
    setAnswer(value);
    setSuccess(correct);
    setMessage(correct ? "إجابة صحيحة! أكملت العملية." : "ليست هذه الإجابة؛ جرّب قطعة أخرى.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className="operation-scene">
          <div className="equation-board">
            <span>{game.equation || `${game.leftCount ?? ""} ${game.operator || "+"} ${game.rightCount ?? ""} = ؟`}</span>
            <div className="equation-objects" aria-label="عناصر العملية">
              {Array.from({ length: Math.min(objectCount, 16) }, (_, index) => (
                <span key={index}>{game.item || "🔵"}</span>
              ))}
            </div>
          </div>
          <DropTarget
            id="operation-answer"
            className={`answer-basket drop-zone${success ? " is-success" : ""}`}
            ariaLabel={game.target || "منطقة الإجابة"}
          >
            <span aria-hidden="true">🧺</span>
            <strong>{answer ?? game.target ?? "ضع الناتج هنا"}</strong>
          </DropTarget>
        </div>
        <div className="choice-tray" aria-label="قطع الإجابة">
          {options.map((option, index) => (
            <DragSource
              key={`${option}-${index}`}
              id={`operation-${index}`}
              data={{ value: option }}
              className="number-tile drag-source"
            >
              {option}
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

export function MatchingGame({ lesson }) {
  const pairs = lesson.game.pairs || [];
  const rightItems = [...pairs].reverse();
  const [matched, setMatched] = useState([]);
  const [message, setMessage] = useState("اسحب كل مجموعة إلى العدد المطابق.");
  const [success, setSuccess] = useState(false);
  const handleDrop = (_activeId, zone, data) => {
    const leftIndex = Number(data.leftIndex);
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
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className="matching-board">
          <div className="matching-column">
            <h3>{lesson.game.leftLabel || "اسحب من هنا"}</h3>
            {pairs.map((pair, index) => (
              <DragSource
                key={`left-${index}`}
                id={`left-${index}`}
                data={{ leftIndex: index }}
                className={`match-card drag-source${matched.includes(index) ? " is-matched" : ""}`}
                disabled={matched.includes(index)}
              >
                {pair.left}
              </DragSource>
            ))}
          </div>
          <span className="matching-connector" aria-hidden="true">↔</span>
          <div className="matching-column">
            <h3>{lesson.game.rightLabel || "طابق مع"}</h3>
            {rightItems.map((pair, index) => {
              const matchedIndex = pairs.findIndex((leftPair) => normalize(leftPair.right) === normalize(pair.right));
              const isMatched = matched.includes(matchedIndex);
              return (
                <DropTarget
                  key={`right-${index}`}
                  id={`right-${index}`}
                  as="button"
                  className={`match-card drop-zone${isMatched ? " is-matched" : ""}`}
                  disabled={isMatched}
                >
                  {pair.right}
                </DropTarget>
              );
            })}
          </div>
        </div>
      </DragContext>
    </GameShell>
  );
}

export function SortingGame({ lesson }) {
  const items = (lesson.game.items || lesson.game.pieces || []).map(String);
  const order = (lesson.game.order || items).map(String);
  const [placed, setPlaced] = useState({});
  const [message, setMessage] = useState("اسحب الأعداد إلى الخانات من الأصغر إلى الأكبر.");
  const [success, setSuccess] = useState(false);
  const handleDrop = (_activeId, zone, data) => {
    if (!zone.startsWith("sort-")) return;
    const index = Number(zone.slice(5));
    const itemIndex = Number(data.itemIndex);
    const alreadyUsed = Object.values(placed).includes(itemIndex);
    if (placed[index] !== undefined || alreadyUsed || normalize(items[itemIndex]) !== normalize(order[index])) {
      setSuccess(false);
      setMessage(placed[index] !== undefined ? "هذه الخانة اكتملت، اختر خانة أخرى." : "رتّب القيم ثم حاول من جديد.");
      return;
    }
    const next = { ...placed, [index]: itemIndex };
    setPlaced(next);
    const complete = Object.keys(next).length === order.length;
    setSuccess(complete);
    setMessage(complete ? "أحسنت! اكتمل الترتيب الصحيح." : "مكان صحيح! تابع ترتيب البطاقات.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className="sorting-slots">
          {order.map((value, index) => (
            <DropTarget
              key={`slot-${index}`}
              id={`sort-${index}`}
              className={`sort-slot drop-zone${placed[index] !== undefined ? " is-filled" : ""}`}
              ariaLabel={`الخانة ${index + 1}`}
            >
              <small>{index + 1}</small>
              <strong>{placed[index] !== undefined ? value : "؟"}</strong>
            </DropTarget>
          ))}
        </div>
        <div className="choice-tray" aria-label="بطاقات الترتيب">
          {items.map((item, index) => {
            const used = Object.values(placed).includes(index);
            return (
              <DragSource
                key={`${item}-${index}`}
                id={`sort-item-${index}`}
                data={{ itemIndex: index }}
                className={`number-tile drag-source${used ? " is-matched" : ""}`}
                disabled={used}
              >
                {item}
              </DragSource>
            );
          })}
        </div>
      </DragContext>
    </GameShell>
  );
}

function ChoiceGame({ lesson }) {
  const { game } = lesson;
  const [selected, setSelected] = useState(null);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("اختر البطاقة المناسبة.");

  function choose(value) {
    setSelected(value);
    const correct = normalize(value) === normalize(game.correct);
    setSuccess(correct);
    setMessage(correct ? "أحسنت! اخترت الإجابة الصحيحة." : "جرّب بطاقة أخرى.");
  }

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <div className="choice-tray" role="group" aria-label="خيارات الإجابة">
        {(game.options || []).map((option, index) => (
          <button
            type="button"
            key={`${option}-${index}`}
            className={`number-tile${selected === option ? (success ? " is-correct" : " is-selected") : ""}`}
            onClick={() => choose(option)}
            disabled={success}
            aria-pressed={selected === option}
          >
            {option}{game.choiceUnit || ""}
          </button>
        ))}
      </div>
    </GameShell>
  );
}

function CityBlockIcon() {
  return (
    <svg viewBox="0 0 56 58" aria-hidden="true">
      <path d="M5 54h46V24L28 5 5 24z" fill="#f2c879" stroke="#79562e" strokeWidth="3" />
      <path d="m3 25 25-21 25 21" fill="#c96d4b" stroke="#79562e" strokeWidth="3" strokeLinejoin="round" />
      <rect x="22" y="35" width="12" height="19" rx="2" fill="#8db5d2" />
      <rect x="10" y="29" width="8" height="8" fill="#fff6ce" />
      <rect x="38" y="29" width="8" height="8" fill="#fff6ce" />
    </svg>
  );
}

function CityGame({ lesson }) {
  const { game } = lesson;
  const target = Number(game.targetValue ?? game.target ?? 0);
  const places = game.places || (lesson.gameType === "build_city_large"
    ? [
        { key: "10000", label: "عشرات الألوف" },
        { key: "1000", label: "الألوف" },
        { key: "100", label: "المئات" },
        { key: "10", label: "العشرات" },
        { key: "1", label: "الآحاد" },
      ]
    : [
        { key: "1000", label: "الألوف" },
        { key: "100", label: "المئات" },
        { key: "10", label: "العشرات" },
        { key: "1", label: "الآحاد" },
      ]);
  const blocks = places.flatMap((place) => {
    const count = Math.floor(target / Number(place.key)) % 10;
    return Array.from({ length: count }, (_, index) => ({
      id: `block-${place.key}-${index}`,
      placeKey: place.key,
      label: place.label,
    }));
  });
  const [placed, setPlaced] = useState({});
  const [message, setMessage] = useState("اسحب كل مبنى إلى الحي الذي يطابق قيمته.");
  const [success, setSuccess] = useState(false);
  const counts = places.reduce((result, place) => {
    result[place.key] = Object.values(placed).filter((key) => key === place.key).length;
    return result;
  }, {});

  const handleDrop = (activeId, overId, data) => {
    const targetKey = overId.replace("city-place-", "");
    if (data.placeKey !== targetKey) {
      setSuccess(false);
      setMessage("هذا المبنى ينتمي إلى حيٍّ آخر. جرّبه في مكانه الصحيح.");
      return;
    }
    if (placed[activeId] !== undefined || counts[targetKey] >= Math.floor(target / Number(targetKey)) % 10) return;
    const next = { ...placed, [activeId]: targetKey };
    const complete = places.every((place) => {
      const expected = Math.floor(target / Number(place.key)) % 10;
      return Object.values(next).filter((key) => key === place.key).length === expected;
    });
    setPlaced(next);
    setSuccess(complete);
    setMessage(complete ? "اكتمل بناء العدد! أحسنت." : "مبنى في مكانه الصحيح. تابع البناء.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className={`city-lots${places.length === 5 ? " has-five-lots" : ""}`}>
          {places.map((place) => (
            <DropTarget
              key={place.key}
              id={`city-place-${place.key}`}
              className="city-lot drop-zone"
              ariaLabel={`حي ${place.label}`}
            >
              <strong>{place.label}</strong>
              <div className="city-lot-buildings">
                {Array.from({ length: counts[place.key] }, (_, index) => <CityBlockIcon key={index} />)}
              </div>
              <small>{counts[place.key]} / {Math.floor(target / Number(place.key)) % 10}</small>
            </DropTarget>
          ))}
        </div>
        <div className="city-building-supply" aria-label="مبانٍ للسحب">
          {blocks.map((block, index) => (
            <DragSource
              key={block.id}
              id={block.id}
              data={{ placeKey: block.placeKey }}
              className="city-building-piece drag-source"
              disabled={placed[block.id] !== undefined}
              ariaLabel={`مبنى ${block.label} ${index + 1}`}
            >
              <CityBlockIcon />
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

function InteractiveScaleGame({ lesson }) {
  const { game } = lesson;
  const pieces = (game.pieces || []).map(String);
  const target = Number(game.targetValue ?? game.target ?? 0);
  const [placed, setPlaced] = useState([]);
  const [message, setMessage] = useState("اسحب الأوزان إلى الكفة اليسرى لموازنة الميزان.");
  const [success, setSuccess] = useState(false);
  const leftTotal = placed.reduce((sum, index) => sum + Number(normalize(pieces[index])), 0);
  const difference = leftTotal - target;
  const rotation = Math.max(-18, Math.min(18, -(difference / Math.max(target, 1)) * 18));
  const panOffset = Math.max(-24, Math.min(24, (difference / Math.max(target, 1)) * 24));

  const handleDrop = (_activeId, overId, data) => {
    if (overId !== "scale-left") return;
    const index = Number(data.pieceIndex);
    if (!Number.isInteger(index) || placed.includes(index)) return;
    const next = [...placed, index];
    const nextTotal = next.reduce((sum, pieceIndex) => sum + Number(normalize(pieces[pieceIndex])), 0);
    const balanced = nextTotal === target;
    setPlaced(next);
    setSuccess(balanced);
    setMessage(balanced ? "توازن الميزان! أحسنت." : "الميزان مائل؛ أضف الوزن المناسب.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className={`scale-scene${success ? " is-balanced" : ""}`} aria-label="ميزان تفاعلي">
          <div className="scale-beam" style={{ transform: `rotate(${rotation}deg)` }} />
          <svg className="scale-stand" viewBox="0 0 80 90" aria-hidden="true">
            <path d="M40 4 9 78h62z" fill="#d4aa63" stroke="#79562e" strokeWidth="4" />
            <rect x="4" y="76" width="72" height="10" rx="5" fill="#79562e" />
          </svg>
          <DropTarget
            id="scale-left"
            as="button"
            className="scale-pan drop-zone"
            style={{ transform: `translateY(${panOffset}px)` }}
            ariaLabel={`الكفة اليسرى، الوزن ${leftTotal}`}
          >
            <span className="scale-pan-label">كفتي</span>
            <strong>{leftTotal}</strong>
            <span className="scale-pan-items">{placed.map((index) => pieces[index]).join(" + ") || "اسحب هنا"}</span>
          </DropTarget>
          <div className="scale-pan scale-pan-reference" style={{ transform: `translateY(${-panOffset}px)` }}>
            <span className="scale-pan-label">الوزن المطلوب</span>
            <strong>{target}</strong>
            <span className="scale-pan-items">⚖️</span>
          </div>
        </div>
        <div className="scale-weights" aria-label="أوزان">
          {pieces.map((piece, index) => (
            <DragSource
              key={`${piece}-${index}`}
              id={`weight-${index}`}
              data={{ pieceIndex: index }}
              className="scale-weight drag-source"
              disabled={placed.includes(index)}
            >
              <span aria-hidden="true">▰</span>{piece}
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

function TriangleDropLine({ id, path, start, end }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  if (start[1] === end[1]) {
    return (
      <rect
        ref={setNodeRef}
        x={Math.min(start[0], end[0]) - 10}
        y={start[1] - 18}
        width={Math.abs(start[0] - end[0]) + 20}
        height="36"
        fill="transparent"
        style={{ pointerEvents: "all" }}
        className={isOver ? "triangle-drop-line is-over" : "triangle-drop-line"}
        role="button"
        tabIndex={0}
        aria-label="ضع عوداً على هذا الضلع"
      />
    );
  }
  return (
    <path
      ref={setNodeRef}
      d={path}
      fill="none"
      stroke="transparent"
      strokeWidth="38"
      strokeLinecap="round"
      style={{ pointerEvents: "stroke" }}
      className={isOver ? "triangle-drop-line is-over" : "triangle-drop-line"}
      role="button"
      tabIndex={0}
      aria-label="ضع عوداً على هذا الضلع"
    />
  );
}

function TriangleConnectGame({ lesson }) {
  const points = lesson.game.points || [[55, 150], [160, 35], [265, 150]];
  const edges = [[0, 1], [1, 2], [2, 0]].map(([startIndex, endIndex]) => {
    const start = points[startIndex];
    const end = points[endIndex];
    return { start, end, path: `M${start[0]} ${start[1]} L${end[0]} ${end[1]}` };
  });
  const [placed, setPlaced] = useState({});
  const [message, setMessage] = useState("اسحب الأعواد الخشبية إلى الأضلاع لتكوين المثلث.");
  const [success, setSuccess] = useState(false);
  const handleDrop = (activeId, overId, data) => {
    const edgeIndex = Number(overId.replace("edge-", ""));
    if (!Number.isInteger(edgeIndex) || placed[edgeIndex] !== undefined || Object.values(placed).includes(data.rodIndex)) return;
    const next = { ...placed, [edgeIndex]: data.rodIndex };
    const complete = Object.keys(next).length === 3;
    setPlaced(next);
    setSuccess(complete);
    setMessage(complete ? "أحسنت! اكتمل المثلث بثلاثة أضلاع." : "عود في مكانه. أضف الأعواد المتبقية.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <svg className="triangle-board" viewBox="0 0 320 190" role="img" aria-label="لوحة بناء مثلث بثلاث نقاط">
          {success && <motion.polygon points={points.map((point) => point.join(",")).join(" ")} initial={{ opacity: 0 }} animate={{ opacity: 0.22 }} fill="#8fbd6a" />}
          {edges.map(({ start, end, path }, index) => (
            <g key={path}>
              <path d={path} fill="none" stroke="#d7dfd0" strokeWidth="10" strokeDasharray="7 8" strokeLinecap="round" />
              {placed[index] !== undefined && <path d={path} fill="none" stroke="#b88340" strokeWidth="11" strokeLinecap="round" />}
              <TriangleDropLine id={`edge-${index}`} path={path} start={start} end={end} />
            </g>
          ))}
          {points.map(([x, y], index) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" className="triangle-point" aria-label={`الرأس ${index + 1}`} />)}
        </svg>
        <div className="triangle-rods" aria-label="أعواد خشبية">
          {[0, 1, 2].map((index) => (
            <DragSource
              key={index}
              id={`rod-${index}`}
              data={{ rodIndex: index }}
              className="triangle-rod drag-source"
              disabled={Object.values(placed).includes(index)}
              ariaLabel={`عود خشبي ${index + 1}`}
            >
              <span aria-hidden="true">🪵</span><small>عود {index + 1}</small>
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

function RoadGame({ lesson }) {
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("اسحب السيارة من البيت إلى المدرسة عبر الطريق المستقيم.");
  const handleDrop = (_activeId, overId) => {
    const correct = overId === "road-straight";
    setSuccess(correct);
    setMessage(correct ? "أحسنت! اخترت القطعة المستقيمة." : "هذا طريق منحني؛ جرّب الطريق المستقيم.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className="road-endpoints"><span>🏠 البيت</span><span>🏫 المدرسة</span></div>
        <div className="road-routes">
          <DropTarget id="road-straight" className={`road-route${success ? " is-correct" : ""}`} ariaLabel="الطريق المستقيم">
            <svg viewBox="0 0 260 48" aria-hidden="true"><path d="M8 24H252" stroke="#72a653" strokeWidth="14" strokeLinecap="round" /></svg>
            <span>مستقيم</span>
          </DropTarget>
          <DropTarget id="road-curved" className="road-route" ariaLabel="الطريق المنحني">
            <svg viewBox="0 0 260 48" aria-hidden="true"><path d="M8 36C65 2 96 48 132 22S205 4 252 30" fill="none" stroke="#d59642" strokeWidth="12" strokeLinecap="round" /></svg>
            <span>منحني</span>
          </DropTarget>
        </div>
        <DragSource id="road-car" className="road-car drag-source" disabled={success} ariaLabel="سيارة صغيرة">
          🚗 اسحب السيارة
        </DragSource>
      </DragContext>
    </GameShell>
  );
}

function ShapeGlyph({ name }) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true">
      {name === "مثلث"
        ? <path d="M50 8 92 72H8z" fill="#f5d38d" stroke="#8b6335" strokeWidth="5" />
        : name === "مستطيل"
          ? <rect x="10" y="22" width="80" height="42" rx="4" fill="#b9d8ed" stroke="#4d7899" strokeWidth="5" />
          : <rect x="20" y="10" width="60" height="60" rx="4" fill="#d8e9be" stroke="#63864a" strokeWidth="5" />}
    </svg>
  );
}

function GeometryReviewGame({ lesson }) {
  const names = lesson.game.pieces || ["مربع", "مستطيل", "مثلث"];
  const order = lesson.game.order || names;
  const [placed, setPlaced] = useState({});
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("اسحب اسم كل شكل إلى بطاقته.");
  const handleDrop = (_activeId, overId, data) => {
    const targetIndex = Number(overId.replace("shape-", ""));
    if (!Number.isInteger(targetIndex) || placed[targetIndex] !== undefined) return;
    if (names[data.nameIndex] !== order[targetIndex]) {
      setSuccess(false);
      setMessage("هذا الاسم لا يطابق الشكل. جرّب بطاقة أخرى.");
      return;
    }
    const next = { ...placed, [targetIndex]: data.nameIndex };
    const complete = Object.keys(next).length === order.length;
    setPlaced(next);
    setSuccess(complete);
    setMessage(complete ? "أحسنت! طابقت الأشكال كلها." : "تطابق صحيح! أكمل البطاقات.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className="shape-gallery">
          {order.map((name, index) => (
            <DropTarget key={index} id={`shape-${index}`} className="shape-card" ariaLabel={`بطاقة شكل ${index + 1}`}>
              <ShapeGlyph name={name} />
              <strong>{placed[index] === undefined ? "ضع الاسم هنا" : names[placed[index]]}</strong>
            </DropTarget>
          ))}
        </div>
        <div className="shape-name-pool">
          {names.map((name, index) => (
            <DragSource
              key={`${name}-${index}`}
              id={`shape-name-${index}`}
              data={{ nameIndex: index }}
              className="shape-name drag-source"
              disabled={Object.values(placed).includes(index)}
            >
              {name}
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

function HarvestGame({ lesson }) {
  const rows = lesson.game.rows || [];
  const fruits = rows.flatMap((row, rowIndex) =>
    Array.from({ length: Number(row.value) || 0 }, (_, index) => ({
      id: `fruit-${rowIndex}-${index}`,
      rowIndex,
      icon: row.icon,
      label: row.label,
    })),
  );
  const [placed, setPlaced] = useState({});
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("اسحب كل ثمرة إلى سلتها المناسبة.");
  const counts = rows.map((_, rowIndex) => Object.values(placed).filter((value) => value === rowIndex).length);
  const handleDrop = (activeId, overId, data) => {
    const targetIndex = Number(overId.replace("harvest-", ""));
    if (targetIndex !== data.rowIndex) {
      setSuccess(false);
      setMessage("هذه الثمرة تنتمي إلى سلة أخرى.");
      return;
    }
    if (placed[activeId] !== undefined) return;
    const next = { ...placed, [activeId]: targetIndex };
    const complete = rows.every((row, index) => Object.values(next).filter((value) => value === index).length === Number(row.value));
    setPlaced(next);
    setSuccess(complete);
    setMessage(complete ? "اكتمل فرز الثمار! أحسنت." : "ثمرة في سلتها الصحيحة. تابع الفرز.");
  };

  return (
    <GameShell lesson={lesson} message={message} success={success}>
      <DragContext onDrop={handleDrop}>
        <div className="harvest-targets">
          {rows.map((row, index) => (
            <DropTarget key={row.label} id={`harvest-${index}`} className="harvest-basket" ariaLabel={`سلة ${row.label}`}>
              <span className="harvest-icon" aria-hidden="true">{row.icon}</span>
              <strong>{row.label}</strong>
              <small>{counts[index]} / {row.value}</small>
            </DropTarget>
          ))}
        </div>
        <div className="harvest-fruits" aria-label="ثمار للسحب">
          {fruits.map((fruit) => (
            <DragSource
              key={fruit.id}
              id={fruit.id}
              data={{ rowIndex: fruit.rowIndex }}
              className="harvest-fruit drag-source"
              disabled={placed[fruit.id] !== undefined}
              ariaLabel={`ثمرة ${fruit.label}`}
            >
              {fruit.icon}
            </DragSource>
          ))}
        </div>
      </DragContext>
    </GameShell>
  );
}

function ShapeBuilderGame({ lesson }) {
  const count = Number(lesson.game.cells || 12);
  const target = Number(lesson.game.targetCells || 4);
  const [selected, setSelected] = useState([]);
  const success = selected.length === target;
  return (
    <GameShell
      lesson={lesson}
      success={success}
      message={success ? "أحسنت! بنيت الشكل المطلوب." : `اختر ${target} مربعات وحدة لبناء الشكل.`}
    >
      <div className="shape-builder-grid" aria-label="مربعات وحدة">
        {Array.from({ length: count }, (_, index) => {
          const active = selected.includes(index);
          return (
            <button
              key={index}
              type="button"
              className={active ? "shape-builder-cell is-selected" : "shape-builder-cell"}
              onClick={() => setSelected((current) => active ? current.filter((item) => item !== index) : current.length < target ? [...current, index] : current)}
              aria-pressed={active}
            >
              {active ? "🌱" : ""}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}

export default function GameEngine({ lesson: lessonData, subject = "math" }) {
  const lesson = { ...lessonData, subject };

  switch (lesson.gameType || lesson.game?.type) {
    case "counting":
      return <CountingGame lesson={lesson} />;
    case "drag-drop":
      return <DragDropGame lesson={lesson} />;
    case "matching":
      return <MatchingGame lesson={lesson} />;
    case "sorting":
    case "number_sort":
    case "addition_build":
    case "regrouping_build":
    case "expanded_number":
    case "operation_match":
      return <SortingGame lesson={lesson} />;
    case "choice":
      return <ChoiceGame lesson={lesson} />;
    case "adventure":
      return <AdventureGame lesson={lesson} />;
    case "lab":
      return <LabGame lesson={lesson} />;
    case "interactive_story":
      return <InteractiveStory key={lesson.id} lesson={lesson} subject={subject} />;
    case "build_city":
    case "build_city_large":
    case "place_value_blocks":
      return <CityGame lesson={lesson} />;
    case "interactive_scale":
      return <InteractiveScaleGame lesson={lesson} />;
    case "triangle_connect":
      return <TriangleConnectGame lesson={lesson} />;
    case "line_ray_builder":
      return <RoadGame lesson={lesson} />;
    case "geometry_review":
      return <GeometryReviewGame lesson={lesson} />;
    case "pictograph_builder":
    case "data_table":
    case "chart_builder":
      return <HarvestGame lesson={lesson} />;
    case "shape_builder":
      return <ShapeBuilderGame lesson={lesson} />;
    default:
      return (
        <div className="game-card unsupported-game" role="status">
          <h2>اللعبة غير متاحة بعد</h2>
          <p>نوع اللعبة: {lesson.gameType || "غير محدد"}</p>
        </div>
      );
  }
}

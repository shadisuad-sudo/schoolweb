import { useState } from "react";
import "./GradeFourSubjectArcade.css";

function ArcadeFrame({ title, icon, prompt, message, complete, onReset, children }) {
  return (
    <section className={`game-card g4-subject-arcade${complete ? " has-success" : ""}`}>
      <header className="g4-arcade-heading">
        <span aria-hidden="true">{icon}</span>
        <div>
          <h2>{title}</h2>
          <p>{prompt}</p>
        </div>
        <button className="g4-arcade-reset" type="button" onClick={onReset}>إعادة اللعب</button>
      </header>
      {children}
      <p className={`game-feedback${complete ? " is-success" : ""}`} role="status" aria-live="polite">
        {message}
      </p>
      {complete && <p className="g4-arcade-win" role="status">أحسنت! أنجزت المهمة. ⭐</p>}
    </section>
  );
}

function FishHabitatGame() {
  const [conditions, setConditions] = useState([]);
  const [message, setMessage] = useState("جهّز موطناً مناسباً للسمكة، ثم شاهدها تستكشفه.");
  const complete = ["water", "space", "shelter"].every((condition) => conditions.includes(condition));

  function prepare(condition) {
    if (conditions.includes(condition)) return;
    const next = [...conditions, condition];
    setConditions(next);
    setMessage(next.length === 3
      ? "اكتمل الموطن المناسب. أحسنت رعاية السمكة!"
      : "رائع، أصبح الموطن أفضل. ما الحاجة التالية؟");
  }

  function reset() {
    setConditions([]);
    setMessage("جهّز موطناً مناسباً للسمكة، ثم شاهدها تستكشفه.");
  }

  return (
    <ArcadeFrame
      title="موطن آمن للسمكة"
      icon="🐠"
      prompt="حسّن الماء والمساحة والمأوى قبل أن تستكشف السمكة بيتها."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <div className={`g4-fish-tank${complete ? " is-ready" : ""}`} aria-label="حوض السمكة">
        <span className="g4-fish" aria-hidden="true">🐠</span>
        <span className="g4-tank-plant" aria-hidden="true">{conditions.includes("shelter") ? "🌿" : ""}</span>
        <span className="g4-tank-bubbles" aria-hidden="true">○　○　○</span>
        <strong>{complete ? "الموطن جاهز" : "حوض يحتاج إلى عناية"}</strong>
      </div>
      <div className="g4-condition-list" aria-label="احتياجات الموطن">
        {[
          ["water", "💧", "نظّف الماء"],
          ["space", "🏠", "اختر حوضاً أوسع"],
          ["shelter", "🌿", "أضف نباتاً مائياً آمناً"],
        ].map(([id, icon, label]) => {
          const done = conditions.includes(id);
          return (
            <button
              key={id}
              className={`g4-arcade-action${done ? " is-done" : ""}`}
              type="button"
              onClick={() => prepare(id)}
              disabled={done}
              aria-pressed={done}
            >
              <span aria-hidden="true">{icon}</span>
              <span>{label}</span>
              <small>{done ? "تم ✓" : "أضف"}</small>
            </button>
          );
        })}
      </div>
      <button
        className="g4-arcade-caution"
        type="button"
        onClick={() => setMessage("توقّف وفكّر: ليس كل ماء موطناً مناسباً لسمكة أليفة. استشر شخصاً بالغاً أو مختصاً قبل نقلها.")}
      >
        أطلقها في جدول قريب
      </button>
    </ArcadeFrame>
  );
}

function DollCareGame() {
  const [stitches, setStitches] = useState(0);
  const [toys, setToys] = useState(["🧸", "🧱", "📚"]);
  const [shared, setShared] = useState(false);
  const [message, setMessage] = useState("ساعد حسنة في إصلاح الدمية وترتيب اللعب ومشاركته.");
  const repaired = stitches >= 3;
  const complete = repaired && toys.length === 0 && shared;

  function addStitch() {
    if (repaired) return;
    const next = stitches + 1;
    setStitches(next);
    setMessage(next === 3
      ? "ثبت الزر بمساعدة شخص بالغ. أصبحت الدمية جاهزة!"
      : "غرزة آمنة أضيفت. واصل تثبيت الزر بمساعدة شخص بالغ.");
  }

  function collectToy(index) {
    const next = toys.filter((_, toyIndex) => toyIndex !== index);
    setToys(next);
    setMessage(next.length ? "لعبة أخرى أصبحت في صندوق الألعاب المشتركة." : "أصبح المكان مرتباً. حان وقت مشاركة اللعب.");
  }

  function reset() {
    setStitches(0);
    setToys(["🧸", "🧱", "📚"]);
    setShared(false);
    setMessage("ساعد حسنة في إصلاح الدمية وترتيب اللعب ومشاركته.");
  }

  return (
    <ArcadeFrame
      title="ورشة الدمية وصندوق اللعب"
      icon="🪆"
      prompt="أصلح الزر بأمان، ثم رتّب الألعاب لتشاركا اللعب."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <div className="g4-doll-scene">
        <div className={`g4-doll${repaired ? " is-repaired" : ""}`} aria-label={repaired ? "دمية تم إصلاح زرها" : "دمية تحتاج إلى تثبيت زر"}>
          <span aria-hidden="true">🪆</span>
          <strong>{repaired ? "الزر ثابت!" : `الزر: ${stitches} / 3 غرز`}</strong>
        </div>
        <div className="g4-doll-task">
          <strong>١. إصلاح آمن</strong>
          <p>اطلب مساعدة شخص بالغ عند استخدام أدوات الخياطة.</p>
          <button className="g4-arcade-action" type="button" onClick={addStitch} disabled={repaired}>
            🧵 أضف غرزة آمنة
          </button>
          <div className="g4-stitch-track" aria-label={`${stitches} من 3 غرز`}>
            {[0, 1, 2].map((index) => <span className={index < stitches ? "is-filled" : ""} key={index} />)}
          </div>
        </div>
      </div>
      <div className="g4-toy-area">
        <div>
          <strong>٢. صندوق الألعاب</strong>
          <p>{repaired ? "اضغط على كل لعبة لترتيبها." : "أكمل إصلاح الدمية أولاً."}</p>
          <div className="g4-loose-toys">
            {toys.map((toy, index) => (
              <button
                key={`${toy}-${index}`}
                type="button"
                onClick={() => collectToy(index)}
                disabled={!repaired}
                aria-label={`ضع اللعبة ${toy} في الصندوق المشترك`}
              >
                {toy}
              </button>
            ))}
            {!toys.length && <span className="g4-empty-note">لا ألعاب على الأرض ✓</span>}
          </div>
        </div>
        <div className="g4-shared-box" aria-label={`${3 - toys.length} ألعاب في الصندوق`}>
          <span aria-hidden="true">🧺</span>
          <strong>{3 - toys.length} / 3</strong>
        </div>
      </div>
      <button
        className="g4-arcade-action g4-share-action"
        type="button"
        onClick={() => {
          setShared(true);
          setMessage("اختيار جميل؛ شاركت اللعب بعد العناية بالدمية وترتيب الألعاب.");
        }}
        disabled={!repaired || toys.length > 0 || shared}
      >
        🤝 أدعُ أخي ليتشارك الدور
      </button>
    </ArcadeFrame>
  );
}

function GrasshopperPlanningGame() {
  const [day, setDay] = useState(0);
  const [energy, setEnergy] = useState(2);
  const [seeds, setSeeds] = useState(0);
  const [rests, setRests] = useState(0);
  const [message, setMessage] = useState("خطط لأيام الجندب: اجمع ٣ بذور، وخذ فترتي راحة على الأقل.");
  const complete = day === 5 && seeds >= 3 && rests >= 2 && energy > 0;
  const finished = day === 5;

  function takeTurn(action) {
    if (finished || (action === "work" && energy === 0)) return;
    const nextDay = day + 1;
    const nextEnergy = action === "work" ? energy - 1 : Math.min(3, energy + 1);
    const nextSeeds = action === "work" ? seeds + 1 : seeds;
    const nextRests = action === "rest" ? rests + 1 : rests;
    setDay(nextDay);
    setEnergy(nextEnergy);
    setSeeds(nextSeeds);
    setRests(nextRests);
    if (nextDay === 5) {
      const won = nextSeeds >= 3 && nextRests >= 2 && nextEnergy > 0;
      setMessage(won
        ? "استعد الجندب للشتاء بعمل متوازن وراحة كافية. أحسنت التخطيط!"
        : "انتهت الأيام الخمسة. راجع توازنك بين جمع الطعام والراحة ثم أعد المحاولة.");
    } else {
      setMessage(action === "work" ? "جمعت بذرة، واستهلكت بعض الطاقة. خطط للخطوة التالية." : "استرحت واستعدت بعض الطاقة. بقيت أيام للاستعداد.");
    }
  }

  function reset() {
    setDay(0);
    setEnergy(2);
    setSeeds(0);
    setRests(0);
    setMessage("خطط لأيام الجندب: اجمع ٣ بذور، وخذ فترتي راحة على الأقل.");
  }

  return (
    <ArcadeFrame
      title="استعداد الجندب للشتاء"
      icon="🦗"
      prompt="وازن بين العمل والراحة خلال خمسة أيام، لتصل إلى الشتاء مستعداً."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <div className="g4-season-dashboard">
        <div className="g4-season-stat"><span aria-hidden="true">📅</span><strong>{day} / 5</strong><small>أيام مضت</small></div>
        <div className="g4-season-stat"><span aria-hidden="true">🌾</span><strong>{seeds} / 3</strong><small>بذور في المخزن</small></div>
        <div className="g4-season-stat"><span aria-hidden="true">⚡</span><strong>{energy} / 3</strong><small>طاقة الجندب</small></div>
        <div className="g4-season-stat"><span aria-hidden="true">☁️</span><strong>{rests} / 2</strong><small>فترات راحة</small></div>
      </div>
      <div className="g4-season-calendar" aria-label={`اليوم ${day} من 5`}>
        {[1, 2, 3, 4, 5].map((number) => (
          <span className={number <= day ? "is-past" : ""} key={number}>{number <= day ? (number % 2 ? "🌾" : "☁️") : number}</span>
        ))}
      </div>
      <div className="g4-season-actions">
        <button type="button" className="g4-arcade-action" onClick={() => takeTurn("work")} disabled={finished || energy === 0}>
          🌾 اجمع بذرة
        </button>
        <button type="button" className="g4-arcade-action" onClick={() => takeTurn("rest")} disabled={finished}>
          ☁️ استرح وخطط
        </button>
      </div>
      {finished && !complete && <p className="g4-retry-hint">لا بأس، غيّر ترتيب العمل والراحة لتجرب خطة أخرى.</p>}
    </ArcadeFrame>
  );
}

const plateFoods = [
  { id: "orange", label: "برتقال", icon: "🍊", group: "produce" },
  { id: "cucumber", label: "خيار", icon: "🥒", group: "produce" },
  { id: "bread", label: "خبز", icon: "🍞", group: "grain" },
  { id: "rice", label: "أرز", icon: "🍚", group: "grain" },
  { id: "egg", label: "بيض", icon: "🥚", group: "protein" },
  { id: "beans", label: "فاصولياء", icon: "🫘", group: "protein" },
  { id: "milk", label: "حليب", icon: "🥛", group: "dairy" },
];

function BalancedPlateGame() {
  const [selected, setSelected] = useState([]);
  const complete = ["produce", "grain", "protein"].every((group) => (
    selected.some((id) => plateFoods.find((food) => food.id === id)?.group === group)
  ));
  const message = complete
    ? "طبق متنوع! اخترت أطعمة من مجموعات مختلفة."
    : "أضف أطعمة متنوعة حتى يجمع طبقك بين الحبوب ومصدر بروتين وخضار أو فاكهة.";

  function toggleFood(id) {
    setSelected((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  return (
    <ArcadeFrame
      title="ابنِ طبقاً متنوعاً"
      icon="🥗"
      prompt="اختر مكونات مختلفة، وشاهد كيف يتنوع طبقك."
      message={message}
      complete={complete}
      onReset={() => setSelected([])}
    >
      <div className="g4-plate-stage">
        <div className={`g4-plate${complete ? " is-balanced" : ""}`} aria-label="محتويات الطبق">
          {selected.length
            ? selected.map((id) => {
              const food = plateFoods.find((item) => item.id === id);
              return (
                <button key={id} type="button" onClick={() => toggleFood(id)} aria-label={`إزالة ${food.label} من الطبق`}>
                  <span aria-hidden="true">{food.icon}</span>
                  <small>{food.label}</small>
                </button>
              );
            })
            : <span className="g4-plate-placeholder">طبق فارغ</span>}
        </div>
        <div className="g4-plate-progress" aria-label={complete ? "اكتمل تنوع الطبق" : "تنوع الطبق قيد الإعداد"}>
          {[
            ["produce", "خضار أو فاكهة"],
            ["grain", "حبوب"],
            ["protein", "مصدر بروتين"],
          ].map(([group, label]) => {
            const filled = selected.some((id) => plateFoods.find((food) => food.id === id)?.group === group);
            return <span className={filled ? "is-filled" : ""} key={group}>{filled ? "✓" : "○"} {label}</span>;
          })}
        </div>
      </div>
      <div className="g4-food-tray" aria-label="اختر الأطعمة">
        {plateFoods.map((food) => {
          const chosen = selected.includes(food.id);
          return (
            <button
              key={food.id}
              className={chosen ? "is-selected" : ""}
              type="button"
              onClick={() => toggleFood(food.id)}
              aria-pressed={chosen}
            >
              <span aria-hidden="true">{food.icon}</span><strong>{food.label}</strong>
            </button>
          );
        })}
      </div>
    </ArcadeFrame>
  );
}

const directions = ["up", "right", "down", "left"];
const directionOffsets = {
  up: [-1, 0],
  right: [0, 1],
  down: [1, 0],
  left: [0, -1],
};
const oppositeDirection = { up: "down", right: "left", down: "up", left: "right" };
const initialCircuitTiles = [
  { id: "upper-corner", name: "السلك الأول", row: 0, column: 1, type: "corner", orientation: 0 },
  { id: "upper-straight", name: "السلك الأفقي", row: 0, column: 2, type: "straight", orientation: 1 },
  { id: "lower-corner-a", name: "السلك عند البطارية", row: 1, column: 1, type: "corner", orientation: 0 },
  { id: "upper-exit", name: "السلك الأخير", row: 0, column: 3, type: "corner", orientation: 0 },
];

function tileConnections(tile) {
  const base = tile.type === "straight" ? ["left", "right"] : ["up", "right"];
  return base.map((direction) => directions[(directions.indexOf(direction) + tile.orientation) % 4]);
}

function circuitIsClosed(tiles) {
  const nodes = new Map(tiles.map((tile) => [`${tile.row},${tile.column}`, {
    connections: tileConnections(tile),
    id: tile.id,
  }]));
  nodes.set("1,0", { connections: ["right"], id: "battery" });
  nodes.set("1,3", { connections: ["up"], id: "bulb" });
  const queue = [[1, 0]];
  const visited = new Set(["1,0"]);

  while (queue.length) {
    const [row, column] = queue.shift();
    const current = nodes.get(`${row},${column}`);
    for (const direction of current.connections) {
      const [rowOffset, columnOffset] = directionOffsets[direction];
      const nextRow = row + rowOffset;
      const nextColumn = column + columnOffset;
      const nextKey = `${nextRow},${nextColumn}`;
      const next = nodes.get(nextKey);
      if (!next || !next.connections.includes(oppositeDirection[direction])) continue;
      if (next.id === "bulb") return true;
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        queue.push([nextRow, nextColumn]);
      }
    }
  }
  return false;
}

function CircuitTile({ tile, onRotate }) {
  const connections = tileConnections(tile);
  const endpoints = {
    up: [32, 4],
    right: [60, 32],
    down: [32, 60],
    left: [4, 32],
  };
  return (
    <button
      className="g4-circuit-tile"
      type="button"
      onClick={onRotate}
      aria-label={`لف ${tile.name} لتغيير اتجاهه`}
      title="اضغط لتدوير السلك"
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        {connections.map((direction) => (
          <line key={direction} x1="32" y1="32" x2={endpoints[direction][0]} y2={endpoints[direction][1]} />
        ))}
        <circle cx="32" cy="32" r="6" />
      </svg>
      <small aria-hidden="true">↻</small>
    </button>
  );
}

function CircuitPuzzleGame() {
  const [tiles, setTiles] = useState(initialCircuitTiles);
  const [message, setMessage] = useState("اضغط على قطع الأسلاك لتدويرها، ووصل البطارية بالمصباح في مسار مغلق.");
  const complete = circuitIsClosed(tiles);

  function rotateTile(id) {
    const next = tiles.map((tile) => (
      tile.id === id ? { ...tile, orientation: (tile.orientation + 1) % 4 } : tile
    ));
    setTiles(next);
    setMessage(circuitIsClosed(next)
      ? "اكتمل المسار المغلق، فأضاء المصباح!"
      : "السلك تحرك. تابع توصيل الأجزاء حتى يكتمل المسار.");
  }

  function reset() {
    setTiles(initialCircuitTiles);
    setMessage("اضغط على قطع الأسلاك لتدويرها، ووصل البطارية بالمصباح في مسار مغلق.");
  }

  const tileAt = (row, column) => tiles.find((tile) => tile.row === row && tile.column === column);

  return (
    <ArcadeFrame
      title="أوصل الدائرة وأضئ المصباح"
      icon="🔋"
      prompt="دوّر قطع الأسلاك لتشكيل مسار مغلق بين البطارية والمصباح."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <p className="g4-circuit-safety">لعبة بنموذج بطارية صغيرة؛ لا تتعامل مع مقابس الكهرباء الحقيقية.</p>
      <div className={`g4-circuit-board${complete ? " is-lit" : ""}`} aria-label="لوحة توصيل الدائرة الكهربائية">
        {[0, 1, 2].map((row) => [0, 1, 2, 3].map((column) => {
          const tile = tileAt(row, column);
          if (row === 1 && column === 0) {
            return <div className="g4-circuit-endpoint" key={`${row}-${column}`} aria-label="بطارية"><span aria-hidden="true">🔋</span><small>بطارية</small></div>;
          }
          if (row === 1 && column === 3) {
            return <div className={`g4-circuit-endpoint g4-circuit-bulb${complete ? " is-lit" : ""}`} key={`${row}-${column}`} aria-label="مصباح"><span aria-hidden="true">{complete ? "💡" : "⚫"}</span><small>مصباح</small></div>;
          }
          return tile
            ? <CircuitTile key={tile.id} tile={tile} onRotate={() => rotateTile(tile.id)} />
            : <div className="g4-circuit-empty" key={`${row}-${column}`} aria-hidden="true" />;
        }))}
      </div>
      <p className="g4-circuit-hint">تلميح: ابدأ بالسلك القريب من البطارية، ثم اتبع المسار حتى المصباح.</p>
    </ArcadeFrame>
  );
}

export default function GradeFourSubjectArcade({ lesson }) {
  switch (lesson.id) {
    case "u1-arabic-l1":
      return <FishHabitatGame />;
    case "u1-arabic-book-l6":
      return <DollCareGame />;
    case "u1-arabic-book-l10":
      return <GrasshopperPlanningGame />;
    case "u1-science-l2":
      return <BalancedPlateGame />;
    case "u2-science-l2":
      return <CircuitPuzzleGame />;
    default:
      return null;
  }
}

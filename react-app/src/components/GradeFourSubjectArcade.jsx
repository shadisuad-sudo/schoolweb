import { useEffect, useState } from "react";
import "./GradeFourSubjectArcade.css";
import GradeFourDigestionPlatformer from "./GradeFourDigestionPlatformer.jsx";
import GradeFourArcadeQuest from "./GradeFourArcadeQuest.jsx";
import GradeFourScienceArcade from "./GradeFourScienceArcade.jsx";
import { gradeFourArcadeMissions } from "./gradeFourArcadeMissions.js";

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

function TeacherGratitudeGame() {
  const [theme, setTheme] = useState("sunny");
  const [phrase, setPhrase] = useState("");
  const [decorations, setDecorations] = useState([]);
  const [contributors, setContributors] = useState([]);
  const [delivered, setDelivered] = useState(false);
  const ready = Boolean(phrase && decorations.length >= 2 && contributors.length === 3);
  const message = delivered
    ? "وصلت بطاقة الصف، وشارك الجميع في كلمات الشكر."
    : "صمّموا بطاقة جماعية، وليضف كل زميل لمسته.";
  const themes = [
    { id: "sunny", label: "صباح مشرق", color: "#fff3c9" },
    { id: "garden", label: "حديقة هادئة", color: "#eaf4de" },
    { id: "sky", label: "سماء زرقاء", color: "#e4f2fb" },
  ];
  const phrases = [
    "شكراً لأنك تشجعيننا على التعلم",
    "نقدّر صبرك واهتمامك",
    "نتعلم معاً كل يوم",
  ];
  const art = [
    { id: "flower", icon: "💐", label: "زهور" },
    { id: "book", icon: "📚", label: "كتب" },
    { id: "star", icon: "⭐", label: "نجوم" },
  ];
  const classmates = [
    { id: "one", icon: "👧", label: "زميلة" },
    { id: "two", icon: "👦", label: "زميل" },
    { id: "three", icon: "🧒", label: "زميل" },
  ];

  function toggleDecoration(id) {
    setDecorations((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  function toggleContributor(id) {
    setContributors((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  function reset() {
    setTheme("sunny");
    setPhrase("");
    setDecorations([]);
    setContributors([]);
    setDelivered(false);
  }

  return (
    <ArcadeFrame
      title="بطاقة الصف لمعلمتي"
      icon="💌"
      prompt="اجمعوا كلمات التقدير والزينة ومساهمات الزملاء في بطاقة واحدة."
      message={message}
      complete={delivered}
      onReset={reset}
    >
      <div className="g4-teacher-layout">
        <div className={`g4-teacher-card theme-${theme}`} style={{ backgroundColor: themes.find((item) => item.id === theme)?.color }}>
          <strong>إلى معلمتنا الغالية</strong>
          <p>{phrase || "اختر كلماتكم لتظهر هنا"}</p>
          <div className="g4-teacher-art">
            {art.filter((item) => decorations.includes(item.id)).map((item) => (
              <span key={item.id} aria-label={item.label}>{item.icon}</span>
            ))}
          </div>
          <div className="g4-teacher-signatures" aria-label={`${contributors.length} من 3 زملاء شاركوا`}>
            {classmates.map((item) => (
              <span className={contributors.includes(item.id) ? "is-added" : ""} key={item.id} aria-hidden="true">
                {contributors.includes(item.id) ? item.icon : "○"}
              </span>
            ))}
          </div>
        </div>
        <div className="g4-teacher-controls">
          <div>
            <strong>١. اختاروا جو البطاقة</strong>
            <div className="g4-theme-picker">
              {themes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={theme === item.id ? "is-selected" : ""}
                  onClick={() => setTheme(item.id)}
                  aria-pressed={theme === item.id}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <strong>٢. أضيفوا كلماتكم</strong>
            <div className="g4-phrase-picker">
              {phrases.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={phrase === item ? "is-selected" : ""}
                  onClick={() => setPhrase(item)}
                  aria-pressed={phrase === item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="g4-teacher-collaboration">
        <div>
          <strong>٣. ليشارك كل زميل بلمسته</strong>
          <div className="g4-teacher-tools">
            {art.map((item) => (
              <button
                key={item.id}
                type="button"
                className={decorations.includes(item.id) ? "is-selected" : ""}
                onClick={() => toggleDecoration(item.id)}
                aria-pressed={decorations.includes(item.id)}
                aria-label={`${decorations.includes(item.id) ? "إزالة" : "إضافة"} ${item.label}`}
              >
                {item.icon}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>٤. أضيفوا مساهمات الزملاء</strong>
          <div className="g4-classmate-tools">
            {classmates.map((item) => (
              <button
                key={item.id}
                type="button"
                className={contributors.includes(item.id) ? "is-selected" : ""}
                onClick={() => toggleContributor(item.id)}
                aria-pressed={contributors.includes(item.id)}
              >
                {item.icon} {contributors.includes(item.id) ? "شارك" : "أضيف"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button
        className="g4-arcade-action g4-teacher-deliver"
        type="button"
        disabled={!ready || delivered}
        onClick={() => setDelivered(true)}
      >
        💌 قدّموا بطاقة الصف
      </button>
    </ArcadeFrame>
  );
}

const wildflowerPatches = [
  { id: "red", icon: "🌺", label: "زهرة حمراء" },
  { id: "yellow", icon: "🌼", label: "زهرة صفراء" },
  { id: "violet", icon: "🪻", label: "زهرة بنفسجية" },
  { id: "pink", icon: "🌸", label: "زهرة وردية" },
];

function WildflowerPhotoGame() {
  const [focus, setFocus] = useState("");
  const [photos, setPhotos] = useState([]);
  const [message, setMessage] = useState("استكشف الزهور البرية وصوّرها في موطنها من دون قطفها.");
  const complete = photos.length === wildflowerPatches.length;

  function takePhoto() {
    if (!focus || photos.includes(focus)) return;
    const next = [...photos, focus];
    setPhotos(next);
    setFocus("");
    setMessage(next.length === wildflowerPatches.length
      ? "اكتمل سجل الصور، وبقيت الأزهار تنمو في موطنها."
      : "صورة جميلة! تركت الزهرة في مكانها وحافظت على موطنها.");
  }

  function reset() {
    setFocus("");
    setPhotos([]);
    setMessage("استكشف الزهور البرية وصوّرها في موطنها من دون قطفها.");
  }

  const focusedFlower = wildflowerPatches.find((flower) => flower.id === focus);

  return (
    <ArcadeFrame
      title="مصور الطبيعة الصغير"
      icon="📷"
      prompt="ابحث عن أربع زهور، وسجّل صورها مع تركها في موطنها."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <div className="g4-meadow">
        {wildflowerPatches.map((flower, index) => {
          const photographed = photos.includes(flower.id);
          return (
            <button
              key={flower.id}
              className={`g4-wildflower${focus === flower.id ? " is-focused" : ""}${photographed ? " is-photographed" : ""}`}
              type="button"
              onClick={() => setFocus(flower.id)}
              disabled={photographed}
              aria-pressed={focus === flower.id}
              aria-label={`${flower.label}${photographed ? "، صُوّرت" : "، اضغط لتركيز الكاميرا"}`}
            >
              <span aria-hidden="true">{flower.icon}</span>
              <strong>{photographed ? "📷 سُجّلت" : `زهرة ${index + 1}`}</strong>
            </button>
          );
        })}
      </div>
      <div className={`g4-camera-view${focusedFlower ? " has-target" : ""}`} aria-live="polite">
        <span aria-hidden="true">{focusedFlower?.icon || "🔍"}</span>
        <strong>{focusedFlower ? focusedFlower.label : "وجّه الكاميرا نحو زهرة"}</strong>
        <button className="g4-arcade-action" type="button" onClick={takePhoto} disabled={!focus}>
          📷 التقط صورة دون قطفها
        </button>
      </div>
      <div className="g4-photo-roll" aria-label={`${photos.length} من 4 صور`}>
        {wildflowerPatches.map((flower) => (
          <span className={photos.includes(flower.id) ? "is-captured" : ""} key={flower.id} aria-label={photos.includes(flower.id) ? `صورة ${flower.label}` : "صورة فارغة"}>
            {photos.includes(flower.id) ? flower.icon : "＋"}
          </span>
        ))}
      </div>
      <button
        className="g4-arcade-caution"
        type="button"
        onClick={() => setMessage("اترك الزهرة في مكانها؛ تصويرها وملاحظة موطنها يساعداننا على حمايتها.")}
      >
        أقطف الزهرة لأتأملها
      </button>
    </ArcadeFrame>
  );
}

const evacuationStops = [
  { id: "class", icon: "🏫", label: "الصف" },
  { id: "hall", icon: "🚪", label: "الممر" },
  { id: "exit", icon: "🌤️", label: "المخرج" },
  { id: "assembly", icon: "👥", label: "نقطة التجمع" },
];

function FireSafetyDrillGame() {
  const [adultInformed, setAdultInformed] = useState(false);
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("في تدريب السلامة، أخبر المعلم واتبع طريق الإخلاء إلى نقطة التجمع.");
  const complete = adultInformed && step === evacuationStops.length - 1;
  const currentStop = evacuationStops[step];
  const nextStop = evacuationStops[step + 1];

  function informAdult() {
    setAdultInformed(true);
    setMessage("أحسنت. بقيت مع المعلم، والآن اتبع مسار الإخلاء بهدوء.");
  }

  function moveAlongRoute() {
    if (!adultInformed || !nextStop) return;
    const nextStep = step + 1;
    setStep(nextStep);
    setMessage(nextStep === evacuationStops.length - 1
      ? "وصلت إلى نقطة التجمع مع المجموعة. بقيت بعيداً عن الخطر."
      : `وصلت إلى ${evacuationStops[nextStep].label}. تابع مع المعلم نحو الخارج.`);
  }

  function reset() {
    setAdultInformed(false);
    setStep(0);
    setMessage("في تدريب السلامة، أخبر المعلم واتبع طريق الإخلاء إلى نقطة التجمع.");
  }

  return (
    <ArcadeFrame
      title="تدريب الإخلاء المدرسي"
      icon="🚒"
      prompt="أخبر المعلم، ثم قُد المجموعة على مسار واضح إلى نقطة التجمع."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <div className="g4-evacuation-map" aria-label="خريطة تدريب الإخلاء">
        {evacuationStops.map((stop, index) => (
          <div className={`g4-evac-stop${index < step ? " is-past" : ""}${index === step ? " is-current" : ""}`} key={stop.id}>
            <span aria-hidden="true">{index < step ? "✓" : stop.icon}</span>
            <strong>{stop.label}</strong>
            {index < evacuationStops.length - 1 && <i aria-hidden="true">←</i>}
          </div>
        ))}
        <button
          className="g4-evac-hazard"
          type="button"
          onClick={() => setMessage("لا تدخل غرفة فيها دخان ولا تقترب من النار. أخبر المعلم واتبع الطريق الآمن.")}
          aria-label="تنبيه: غرفة بعيدة فيها دخان، لا تدخلها"
        >
          <span aria-hidden="true">⚠️</span>
          <strong>غرفة فيها دخان</strong>
          <small>ابتعد عنها</small>
        </button>
      </div>
      <div className="g4-evac-status">
        <span aria-hidden="true">{currentStop.icon}</span>
        <div>
          <strong>موقع المجموعة: {currentStop.label}</strong>
          <p>لا تعد لجلب الأغراض، وابقَ مع المعلم والمجموعة.</p>
        </div>
      </div>
      {!adultInformed ? (
        <button className="g4-arcade-action g4-evac-action" type="button" onClick={informAdult}>
          🧑‍🏫 أخبر المعلم فوراً
        </button>
      ) : (
        <button
          className="g4-arcade-action g4-evac-action"
          type="button"
          onClick={moveAlongRoute}
          disabled={complete}
        >
          {nextStop ? `اتبع المعلم إلى ${nextStop.label} ←` : "وصلتم بأمان"}
        </button>
      )}
    </ArcadeFrame>
  );
}

const foodGroupItems = [
  { id: "bread", icon: "🍞", label: "خبز", group: "grain" },
  { id: "milk", icon: "🥛", label: "حليب", group: "dairy" },
  { id: "orange", icon: "🍊", label: "برتقال", group: "fruit" },
  { id: "egg", icon: "🥚", label: "بيض", group: "protein" },
  { id: "rice", icon: "🍚", label: "أرز", group: "grain" },
  { id: "yogurt", icon: "🥣", label: "لبن", group: "dairy" },
  { id: "apple", icon: "🍎", label: "تفاح", group: "fruit" },
  { id: "lentils", icon: "🫘", label: "عدس", group: "protein" },
];
const foodGroupBins = [
  { id: "grain", label: "الحبوب", icon: "🌾" },
  { id: "dairy", label: "الألبان", icon: "🥛" },
  { id: "fruit", label: "الفواكه", icon: "🍎" },
  { id: "protein", label: "مصادر البروتين", icon: "🥚" },
];

function FoodGroupSprintGame() {
  const [itemIndex, setItemIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(45);
  const [message, setMessage] = useState("صنّف كل طعام في سلة مجموعته قبل انتهاء الوقت.");
  const complete = itemIndex === foodGroupItems.length && score >= 6;
  const failed = seconds === 0 || (itemIndex === foodGroupItems.length && !complete);
  const active = !complete && !failed;
  const item = foodGroupItems[itemIndex];

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [active]);

  function sortInto(group) {
    if (!active || !item) return;
    const correct = item.group === group;
    const nextScore = correct ? score + 1 : score;
    const nextIndex = itemIndex + 1;
    setScore(nextScore);
    setItemIndex(nextIndex);
    if (nextIndex === foodGroupItems.length) {
      setMessage(nextScore >= 6
        ? "وصلت الأطعمة إلى سلالها الصحيحة. أحسنت التصنيف!"
        : "انتهى السير، لكن احتجت إلى ست إجابات صحيحة على الأقل. أعد الجولة وحاول.");
    } else {
      setMessage(correct ? "صحيح! وصل الطعام إلى سلته." : "لا تناسبه هذه السلة؛ واصل التصنيف.");
    }
  }

  function reset() {
    setItemIndex(0);
    setScore(0);
    setSeconds(45);
    setMessage("صنّف كل طعام في سلة مجموعته قبل انتهاء الوقت.");
  }

  return (
    <ArcadeFrame
      title="سير سوق المجموعات الغذائية"
      icon="🛒"
      prompt="التقط كل طعام وأرسله إلى سلة مجموعته قبل انتهاء الوقت."
      message={failed && seconds === 0 ? "انتهى الوقت. ابدأ جولة جديدة وحاول التصنيف بسرعة وهدوء." : message}
      complete={complete}
      onReset={reset}
    >
      <div className="g4-market-score">
        <span>الوقت <strong>{seconds}ث</strong></span>
        <span>الصحيح <strong>{score} / 8</strong></span>
        <span>المتبقي <strong>{Math.max(0, foodGroupItems.length - itemIndex)}</strong></span>
      </div>
      <div className={`g4-food-conveyor${active ? " is-moving" : ""}`} aria-live="polite">
        {item ? (
          <div className="g4-market-item" key={item.id}>
            <span aria-hidden="true">{item.icon}</span>
            <strong>{item.label}</strong>
          </div>
        ) : (
          <div className="g4-market-item"><span aria-hidden="true">🏁</span><strong>انتهت الجولة</strong></div>
        )}
      </div>
      <div className="g4-market-bins" aria-label="سلال المجموعات الغذائية">
        {foodGroupBins.map((bin) => (
          <button
            key={bin.id}
            className="g4-market-bin"
            type="button"
            onClick={() => sortInto(bin.id)}
            disabled={!active}
          >
            <span aria-hidden="true">{bin.icon}</span>
            <strong>{bin.label}</strong>
          </button>
        ))}
      </div>
    </ArcadeFrame>
  );
}

const preservationMethods = [
  { id: "cool", label: "تبريد", icon: "❄️" },
  { id: "dry", label: "تجفيف", icon: "☀️" },
  { id: "freeze", label: "تجميد", icon: "🧊" },
  { id: "can", label: "تعليب محكم", icon: "🫙" },
];
const preservationFoods = [
  { id: "milk", icon: "🥛", label: "الحليب", method: "cool" },
  { id: "grapes", icon: "🍇", label: "العنب", method: "dry" },
  { id: "fish", icon: "🐟", label: "السمك", method: "freeze" },
  { id: "tomato", icon: "🍅", label: "الطماطم", method: "can" },
];

function FoodPreservationGame() {
  const [methods, setMethods] = useState({});
  const [freshness, setFreshness] = useState(preservationFoods.map(() => 3));
  const [day, setDay] = useState(0);
  const [message, setMessage] = useState("اختر طريقة مناسبة لكل طعام، ثم تقدّم يوماً لترى أثر الحفظ.");
  const complete = day === 3 && freshness.every((level) => level > 0);
  const failed = day === 3 && !complete;
  const assignedAll = preservationFoods.every((food) => methods[food.id]);

  function chooseMethod(foodId, methodId) {
    setMethods((current) => ({ ...current, [foodId]: methodId }));
    setMessage("طريقة الحفظ سُجلت. راجع بقية الأطعمة قبل تقدّم اليوم.");
  }

  function advanceDay() {
    if (!assignedAll || day >= 3) return;
    const nextFreshness = preservationFoods.map((food, index) => (
      Math.max(0, freshness[index] - (methods[food.id] === food.method ? 0 : 1))
    ));
    const nextDay = day + 1;
    setFreshness(nextFreshness);
    setDay(nextDay);
    setMessage(nextDay === 3
      ? nextFreshness.every((level) => level > 0)
        ? "بقيت الأطعمة محفوظة خلال الأيام الثلاثة. أحسنت إدارة المطبخ!"
        : "فقد بعض الطعام نضارته. جرّب طرق حفظ مناسبة ثم أعد الأيام."
      : "مرّ يوم. راقب النضارة ويمكنك تعديل طريقة الحفظ قبل اليوم التالي.");
  }

  function reset() {
    setMethods({});
    setFreshness(preservationFoods.map(() => 3));
    setDay(0);
    setMessage("اختر طريقة مناسبة لكل طعام، ثم تقدّم يوماً لترى أثر الحفظ.");
  }

  return (
    <ArcadeFrame
      title="مدير مطبخ الحفظ"
      icon="🧺"
      prompt="احفظ أربعة أطعمة بطرق مناسبة، وحافظ على نضارتها خلال ثلاثة أيام."
      message={message}
      complete={complete}
      onReset={reset}
    >
      <div className="g4-preserve-days" aria-label={`اليوم ${day} من 3`}>
        <span>مرور الأيام</span>
        {[1, 2, 3].map((number) => <i className={number <= day ? "is-past" : ""} key={number}>{number}</i>)}
      </div>
      <div className="g4-preserve-foods">
        {preservationFoods.map((food, index) => (
          <div className="g4-preserve-food" key={food.id}>
            <div className="g4-preserve-food-heading">
              <span aria-hidden="true">{food.icon}</span>
              <strong>{food.label}</strong>
              <small>النضارة {freshness[index]} / 3</small>
            </div>
            <div className="g4-freshness-meter" aria-label={`نضارة ${food.label}: ${freshness[index]} من 3`}>
              {[1, 2, 3].map((level) => <i className={level <= freshness[index] ? "is-fresh" : ""} key={level} />)}
            </div>
            <label>
              طريقة الحفظ
              <select
                value={methods[food.id] || ""}
                onChange={(event) => chooseMethod(food.id, event.target.value)}
                disabled={day === 3}
              >
                <option value="">اختر طريقة</option>
                {preservationMethods.map((method) => (
                  <option value={method.id} key={method.id}>{method.icon} {method.label}</option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </div>
      <button className="g4-arcade-action g4-advance-day" type="button" onClick={advanceDay} disabled={!assignedAll || day === 3}>
        📅 تقدّم يوماً
      </button>
      {failed && <p className="g4-retry-hint">بدّل طريقة الحفظ التي لم تناسب الطعام، ثم ابدأ جولة جديدة.</p>}
    </ArcadeFrame>
  );
}

export default function GradeFourSubjectArcade({ lesson }) {
  switch (lesson.id) {
    case "u1-arabic-l1":
      return <FishHabitatGame />;
    case "u1-arabic-l3":
      return <FireSafetyDrillGame />;
    case "u1-arabic-l4":
      return <TeacherGratitudeGame />;
    case "u1-arabic-book-l4":
      return <WildflowerPhotoGame />;
    case "u1-arabic-book-l6":
      return <DollCareGame />;
    case "u1-arabic-book-l10":
      return <GrasshopperPlanningGame />;
    case "u1-science-l1":
      return <FoodGroupSprintGame />;
    case "u1-science-l2":
      return <BalancedPlateGame />;
    case "u1-science-l3":
      return <FoodPreservationGame />;
    case "u1-science-l4":
      return <GradeFourDigestionPlatformer />;
    case "u1-science-l5":
    case "u1-science-l6":
    case "u1-science-l7":
      return <GradeFourScienceArcade lessonId={lesson.id} />;
    case "u2-science-l2":
      return <CircuitPuzzleGame />;
    default:
      return gradeFourArcadeMissions[lesson.id]
        ? <GradeFourArcadeQuest lesson={lesson} mission={gradeFourArcadeMissions[lesson.id]} />
        : null;
  }
}

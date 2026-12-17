import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import "./EvenNumbersArcade.css";

const WIDTH = 960;
const HEIGHT = 420;
const TARGET_SCORE = 60;
const MAX_LIVES = 5;
const FALLING_NUMBERS = [24, 13, 36, 25, 48, 31, 62, 47, 80, 54, 93, 76, 101, 88, 117, 120];

function arabicNumber(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function createGame() {
  return {
    x: WIDTH / 2,
    items: [],
    nextNumber: 0,
    nextSpawnAt: 0.8,
    time: 0,
    score: 0,
    lives: MAX_LIVES,
    combo: 0,
  };
}

function drawScene(context, game, reducedMotion) {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#11152f");
  sky.addColorStop(0.72, "#242451");
  sky.addColorStop(1, "#482b58");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  for (let index = 0; index < 58; index += 1) {
    const drift = reducedMotion ? 0 : game.time * (7 + (index % 4) * 3);
    const x = (index * 173 + drift) % WIDTH;
    const y = (index * 67) % 290;
    context.globalAlpha = 0.42 + ((index % 3) * 0.18);
    context.fillStyle = index % 5 === 0 ? "#70e8ee" : "#ffffff";
    context.fillRect(Math.round(x), y, index % 7 === 0 ? 3 : 2, 2);
  }
  context.globalAlpha = 1;

  context.fillStyle = "rgba(255, 213, 122, 0.13)";
  context.beginPath();
  context.arc(780, 95, 44, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#ffd98a";
  context.beginPath();
  context.arc(780, 95, 27, 0, Math.PI * 2);
  context.fill();

  for (let index = 0; index < 17; index += 1) {
    const width = 32 + ((index * 19) % 48);
    const height = 40 + ((index * 31) % 82);
    const x = index * 59;
    const y = HEIGHT - 67 - height;
    context.fillStyle = index % 2 === 0 ? "#222443" : "#292749";
    context.fillRect(x, y, width, height);
    context.fillStyle = "#59617d";
    for (let row = y + 12; row < HEIGHT - 72; row += 18) {
      for (let column = x + 9; column < x + width - 5; column += 15) {
        context.globalAlpha = (index + Math.floor(row / 18) + Math.floor(column / 15)) % 3 === 0 ? 0.7 : 0.24;
        context.fillRect(column, row, 5, 6);
      }
    }
    context.globalAlpha = 1;
  }

  context.fillStyle = "#171b36";
  context.fillRect(0, HEIGHT - 58, WIDTH, 58);
  context.fillStyle = "#72e7df";
  context.fillRect(0, HEIGHT - 58, WIDTH, 3);
  context.fillStyle = "rgba(114, 231, 223, 0.16)";
  context.fillRect(0, HEIGHT - 53, WIDTH, 2);

  game.items.forEach((item) => {
    const even = item.value % 2 === 0;
    const tint = even ? "#70e8ee" : "#ff8d8d";
    context.save();
    context.shadowColor = tint;
    context.shadowBlur = 18;
    context.fillStyle = even ? "#275b78" : "#713e67";
    context.fillRect(item.x - 34, item.y - 25, 68, 50);
    context.restore();
    context.strokeStyle = tint;
    context.lineWidth = 3;
    context.strokeRect(item.x - 34, item.y - 25, 68, 50);
    context.save();
    context.direction = "rtl";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "900 23px system-ui, sans-serif";
    context.fillStyle = "#ffffff";
    context.fillText(arabicNumber(item.value), item.x, item.y + 1);
    context.restore();
  });

  const shipY = HEIGHT - 85;
  const shipX = Math.round(game.x);
  context.fillStyle = "rgba(255, 142, 107, 0.85)";
  context.fillRect(shipX - 25, shipY + 28, 12, 15);
  context.fillRect(shipX + 13, shipY + 28, 12, 15);
  context.fillStyle = "#f4b35e";
  context.fillRect(shipX - 18, shipY + 31, 7, 11);
  context.fillRect(shipX + 11, shipY + 31, 7, 11);
  context.fillStyle = "#f2efff";
  context.fillRect(shipX - 42, shipY + 5, 84, 26);
  context.fillStyle = "#6e70df";
  context.fillRect(shipX - 30, shipY - 5, 60, 28);
  context.fillStyle = "#8ff5ef";
  context.fillRect(shipX - 17, shipY + 1, 34, 13);
  context.fillStyle = "#ffffff";
  context.fillRect(shipX - 5, shipY + 2, 11, 10);
  context.fillStyle = "#ffd166";
  context.fillRect(shipX - 51, shipY + 21, 12, 7);
  context.fillRect(shipX + 39, shipY + 21, 12, 7);
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

export default function EvenNumbersArcade() {
  const canvasRef = useRef(null);
  const gameRef = useRef(createGame());
  const keysRef = useRef({ left: false, right: false });
  const audioContextRef = useRef(null);
  const soundEnabledRef = useRef(true);
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("intro");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [feedback, setFeedback] = useState("انظر إلى رقم الآحاد، ثم حرّك المركبة لالتقاط العدد الزوجي.");
  const [soundNotice, setSoundNotice] = useState("");

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => () => {
    const context = audioContextRef.current;
    if (context && context.state !== "closed") void context.close();
  }, []);

  function playTone(frequency, duration = 0.12) {
    if (!soundEnabledRef.current) return;
    if (typeof window.AudioContext !== "function") {
      setSoundNotice("الصوت غير متاح في هذا المتصفح، ويمكن متابعة اللعبة.");
      return;
    }

    try {
      let context = audioContextRef.current;
      if (!context || context.state === "closed") {
        context = new window.AudioContext();
        audioContextRef.current = context;
      }

      const play = () => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(frequency, context.currentTime);
        gain.gain.setValueAtTime(0.0001, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + duration);
        setSoundNotice("");
      };

      if (context.state === "suspended") {
        void context.resume().then(play).catch(() => {
          setSoundNotice("تعذر تشغيل الصوت؛ يمكن متابعة اللعبة بالمؤثرات المرئية.");
        });
      } else {
        play();
      }
    } catch {
      setSoundNotice("تعذر تشغيل الصوت؛ يمكن متابعة اللعبة بالمؤثرات المرئية.");
    }
  }

  function startGame() {
    gameRef.current = createGame();
    keysRef.current = { left: false, right: false };
    setScore(0);
    setLives(MAX_LIVES);
    setFeedback("انطلقوا! اجمعوا الأعداد الزوجية واتركوا الأعداد الفردية.");
    setPhase("playing");
    playTone(520, 0.14);
  }

  function movePlayer(direction) {
    if (phase !== "playing") return;
    gameRef.current.x = clamp(gameRef.current.x + direction * 112, 62, WIDTH - 62);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!context) return undefined;

    const game = gameRef.current;
    if (phase !== "playing") {
      drawScene(context, game, reduceMotion);
      return undefined;
    }

    let frameId;
    let previousTime = 0;
    const update = (timestamp) => {
      const elapsed = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
      previousTime = timestamp;
      game.time += elapsed;

      const moveDirection = Number(keysRef.current.right) - Number(keysRef.current.left);
      game.x = clamp(game.x + moveDirection * 390 * elapsed, 62, WIDTH - 62);

      if (game.nextNumber < FALLING_NUMBERS.length && game.time >= game.nextSpawnAt) {
        const wave = Math.min(3, Math.floor(game.score / 20) + 1);
        const value = FALLING_NUMBERS[game.nextNumber];
        game.items.push({
          value,
          y: -30,
          speed: 42 + wave * 16,
          x: game.nextNumber === 0
            ? WIDTH / 2
            : 62 + Math.random() * (WIDTH - 124),
        });
        game.nextNumber += 1;
        game.nextSpawnAt = game.time + Math.max(0.88, 1.18 - (wave - 1) * 0.12);
      }

      for (let index = game.items.length - 1; index >= 0; index -= 1) {
        const item = game.items[index];
        item.y += item.speed * elapsed;

        const shipY = HEIGHT - 85;
        const caught = item.y + 25 >= shipY - 5
          && item.y - 25 <= shipY + 33
          && Math.abs(item.x - game.x) <= 68;
        if (caught) {
          game.items.splice(index, 1);
          if (item.value % 2 === 0) {
            game.score += 10;
            game.combo += 1;
            setScore(game.score);
            setFeedback(`أحسنتم! ${arabicNumber(item.value)} زوجيّ؛ رقم الآحاد ${arabicNumber(item.value % 10)}.`);
            playTone(740 + Math.min(game.combo, 4) * 65, 0.11);
          } else {
            game.lives -= 1;
            game.combo = 0;
            setLives(game.lives);
            setFeedback(`${arabicNumber(item.value)} فرديّ؛ آحاده ${arabicNumber(item.value % 10)}. انتبهوا للعدد التالي!`);
            playTone(190, 0.2);
          }
        } else if (item.y > HEIGHT + 30) {
          game.items.splice(index, 1);
        }
      }

      if (game.score >= TARGET_SCORE) {
        setFeedback("رائع! التقطتم الأعداد الزوجية وتعرّفتم إلى قاعدة القسمة على ٢.");
        setPhase("won");
      } else if (game.lives <= 0) {
        setFeedback("انتهت المحاولات. تذكّروا: العدد يقبل القسمة على ٢ إذا كان آحاده زوجياً.");
        setPhase("lost");
      } else if (game.nextNumber >= FALLING_NUMBERS.length && game.items.length === 0) {
        setFeedback("انتهت موجة الأعداد! جرّبوا مرة أخرى لتلتقطوا أعداداً زوجية أكثر.");
        setPhase("lost");
      }

      drawScene(context, game, reduceMotion);
      frameId = window.requestAnimationFrame(update);
    };

    frameId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frameId);
  }, [phase, reduceMotion]);

  useEffect(() => {
    if (phase !== "playing") return undefined;

    const onKeyDown = (event) => {
      if (["ArrowLeft", "ArrowRight", "a", "A", "d", "D"].includes(event.key)) {
        event.preventDefault();
      }
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        keysRef.current.left = true;
      }
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (event) => {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        keysRef.current.left = false;
      }
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        keysRef.current.right = false;
      }
    };
    const clearKeys = () => {
      keysRef.current = { left: false, right: false };
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeys);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, [phase]);

  const wave = Math.min(3, Math.floor(score / 20) + 1);

  return (
    <section className="even-arcade" aria-labelledby="even-arcade-title">
      <header className="even-arcade-header">
        <div>
          <p className="even-arcade-kicker">لعبة أركيد · مهمة فضائية</p>
          <h2 id="even-arcade-title">حارس مدار الأعداد</h2>
          <p>التقطوا الأعداد التي تقبل القسمة على ٢، واتركوا الأعداد الفردية تمرّ.</p>
        </div>
        <button
          type="button"
          className="even-arcade-sound"
          onClick={() => {
            const enabled = !soundEnabledRef.current;
            soundEnabledRef.current = enabled;
            setSoundEnabled(enabled);
            setSoundNotice("");
            if (enabled) playTone(520, 0.08);
          }}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "كتم صوت اللعبة" : "تشغيل صوت اللعبة"}
        >
          <span aria-hidden="true">{soundEnabled ? "🔊" : "🔇"}</span>
          <span>{soundEnabled ? "الصوت يعمل" : "الصوت مكتوم"}</span>
        </button>
      </header>

      <div className="even-arcade-rule" aria-label="قاعدة القسمة على ٢">
        <span>رقم الآحاد يكون:</span>
        <bdi dir="ltr">٠</bdi><bdi dir="ltr">٢</bdi><bdi dir="ltr">٤</bdi><bdi dir="ltr">٦</bdi><bdi dir="ltr">٨</bdi>
      </div>

      {soundNotice && <p className="even-arcade-notice" role="status">{soundNotice}</p>}

      <div className="even-arcade-screen">
        <div className="even-arcade-hud" aria-label="نتيجة اللعبة">
          <span>النقاط <bdi dir="ltr">{arabicNumber(score)}</bdi> / <bdi dir="ltr">{arabicNumber(TARGET_SCORE)}</bdi></span>
          <span>الموجة <bdi dir="ltr">{arabicNumber(wave)}</bdi> من ٣</span>
          <span aria-label={`${lives} محاولات متبقية`}>المحاولات {"💚".repeat(lives)}{"🖤".repeat(MAX_LIVES - lives)}</span>
        </div>
        <canvas
          ref={canvasRef}
          className="even-arcade-canvas"
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label="ساحة لعبة فضائية بأعداد تسقط نحو مركبة تتحرك أفقياً"
        />
        {(phase === "intro" || phase === "won" || phase === "lost") && (
          <div className={`even-arcade-overlay is-${phase}`}>
            <div className="even-arcade-card">
              <span className="even-arcade-card-icon" aria-hidden="true">
                {phase === "won" ? "🏆" : phase === "lost" ? "🛸" : "👾"}
              </span>
              <h3>{phase === "won" ? "مهمة ناجحة!" : phase === "lost" ? "المحاولة القادمة أفضل" : "هل أنتم مستعدون؟"}</h3>
              <p>
                {phase === "intro"
                  ? "حرّكوا المركبة والتقطوا ٦ أعداد زوجية. اتركوا الأعداد الفردية تمرّ."
                  : phase === "won"
                    ? "وصلتم إلى الهدف! تذكّروا أن آحاد العدد الزوجي ٠ أو ٢ أو ٤ أو ٦ أو ٨."
                    : "راجعوا رقم الآحاد، ثم أعيدوا المحاولة. لا بأس من التجربة والتعلّم!"}
              </p>
              {phase !== "intro" && <strong className="even-arcade-final-score">نتيجتكم: {arabicNumber(score)} نقطة</strong>}
              <button type="button" className="even-arcade-start" onClick={startGame}>
                {phase === "intro" ? "ابدأوا اللعب" : "العبوا من جديد"}
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="even-arcade-controls">
        <button
          type="button"
          className="even-arcade-direction"
          onClick={() => movePlayer(-1)}
          disabled={phase !== "playing"}
          aria-label="حرّك المركبة إلى اليسار"
        >
          ◀
        </button>
        <p>استخدموا الأسهم أو أزرار الحركة</p>
        <button
          type="button"
          className="even-arcade-direction"
          onClick={() => movePlayer(1)}
          disabled={phase !== "playing"}
          aria-label="حرّك المركبة إلى اليمين"
        >
          ▶
        </button>
      </div>
      <p className="even-arcade-feedback" role="status" aria-live="polite">{feedback}</p>
      <p className="even-arcade-accessible-hint">
        تلميح: العدد يقبل القسمة على ٢ إذا انتهى بأحد الأرقام الزوجية.
      </p>
    </section>
  );
}

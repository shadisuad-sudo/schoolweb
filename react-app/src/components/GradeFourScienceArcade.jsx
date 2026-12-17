import { useEffect, useRef, useState } from "react";
import "./GradeFourScienceArcade.css";

const WIDTH = 960;
const HEIGHT = 540;
const HEALTHY_FOOD_MISSION = {
  id: "u1-science-l5",
  title: "حارس الهضم",
  icon: "🧼",
  mode: "gut",
  objective: "اجمع أدوات النظافة والطعام الآمن، وابتعد عن الجراثيم المتحركة.",
  target: 4,
  items: [
    [220, 160, "🧼"], [420, 390, "💧"],
    [650, 170, "🥗"], [835, 390, "🍎"],
  ],
  hazards: [[520, 285]],
};
const AIRWAY_MISSION = {
  id: "u1-science-l6",
  title: "رحلة فقاعة الأكسجين",
  icon: "🫧",
  mode: "airway",
  objective: "وجّه فقاعة الهواء عبر الأنف والقصبة الهوائية حتى الرئتين.",
  target: 5,
  items: [
    [185, 190, "💨"], [345, 360, "🫧"], [515, 205, "💨"],
    [685, 355, "🫧"], [840, 220, "💨"],
  ],
  hazards: [[270, 290], [455, 315], [635, 270], [785, 300]],
};
const CLEAN_AIR_MISSION = {
  id: "u1-science-l7",
  title: "مهمة الهواء النظيف",
  icon: "🌿",
  mode: "clean-air",
  objective: "ابتعد عن الدخان، واقترب من محطات الحي واضغط زر التفاعل.",
  target: 3,
  stations: [
    { x: 250, y: 170, icon: "🪟", label: "هوّئ الغرفة" },
    { x: 510, y: 390, icon: "🤧", label: "غطِّ الفم عند السعال" },
    { x: 790, y: 170, icon: "🌳", label: "اختر هواءً أنظف" },
  ],
  hazards: [[360, 270], [640, 275], [875, 360]],
};
const missions = {
  [HEALTHY_FOOD_MISSION.id]: HEALTHY_FOOD_MISSION,
  [AIRWAY_MISSION.id]: AIRWAY_MISSION,
  [CLEAN_AIR_MISSION.id]: CLEAN_AIR_MISSION,
};
const INITIAL_HUD = {
  phase: "loading",
  score: 0,
  lives: 5,
  timeLeft: 60,
  collected: 0,
  progress: 0,
  message: "جارٍ تجهيز اللعبة...",
};
const EMPTY_CONTROLS = { left: false, right: false, up: false, down: false, action: false };

function makeTouchHandlers(controlsRef, name) {
  function setPressed(event, pressed) {
    event.preventDefault();
    if (pressed && event.currentTarget.setPointerCapture) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    controlsRef.current[name] = pressed;
  }

  return {
    onPointerDown: (event) => setPressed(event, true),
    onPointerUp: (event) => setPressed(event, false),
    onPointerCancel: (event) => setPressed(event, false),
    onLostPointerCapture: (event) => setPressed(event, false),
    onContextMenu: (event) => event.preventDefault(),
  };
}

export default function GradeFourScienceArcade({ lessonId }) {
  const mission = missions[lessonId];
  const mountRef = useRef(null);
  const gameRef = useRef(null);
  const sceneRef = useRef(null);
  const controlsRef = useRef({ ...EMPTY_CONTROLS });
  const activeRef = useRef(false);
  const [hud, setHud] = useState(INITIAL_HUD);
  const [engineError, setEngineError] = useState("");

  useEffect(() => {
    const keyControls = {
      ArrowLeft: "left", KeyA: "left",
      ArrowRight: "right", KeyD: "right",
      ArrowUp: "up", KeyW: "up",
      ArrowDown: "down", KeyS: "down",
      Space: "action", Enter: "action",
    };

    function onKeyDown(event) {
      const control = keyControls[event.code];
      if (!activeRef.current || !control || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      controlsRef.current[control] = true;
    }

    function onKeyUp(event) {
      const control = keyControls[event.code];
      if (!activeRef.current || !control || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      controlsRef.current[control] = false;
    }

    function clearControls() {
      controlsRef.current = { ...EMPTY_CONTROLS };
    }

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", clearControls);
    return () => {
      activeRef.current = false;
      clearControls();
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", clearControls);
    };
  }, []);

  useEffect(() => {
    if (!mission) return undefined;
    let active = true;
    let game;

    import("phaser").then(({ default: Phaser }) => {
      if (!active || !mountRef.current) return;

      class ScienceMissionScene extends Phaser.Scene {
        constructor() {
          super("science-mission");
          this.running = false;
          this.ended = false;
          this.score = 0;
          this.lives = 5;
          this.timeLeft = 60;
          this.collected = 0;
          this.secondAccumulator = 0;
          this.hudAccumulator = 0;
          this.invulnerableUntil = 0;
          this.checkpointX = 75;
          this.checkpointY = HEIGHT / 2;
        }

        create() {
          this.drawBackdrop();
          this.playerX = 75;
          this.playerY = HEIGHT / 2;
          this.playerAura = this.add.circle(this.playerX, this.playerY, 29, 0xffffff, 0.7)
            .setStrokeStyle(3, 0xffffff, 0.9).setDepth(8);
          this.player = this.add.text(this.playerX, this.playerY, mission.mode === "airway" ? "🫧" : "🧒", {
            fontSize: "42px",
          }).setOrigin(0.5).setDepth(9);
          this.collectibles = (mission.items || []).map(([x, y, icon]) => {
            const item = this.add.text(x, y, icon, { fontSize: "34px" }).setOrigin(0.5).setDepth(6);
            this.tweens.add({ targets: item, y: y - 10, duration: 650 + (x % 4) * 90, yoyo: true, repeat: -1 });
            return { object: item, x, y, active: true };
          });
          this.hazards = mission.hazards.map(([x, y], index) => {
            const icon = mission.mode === "gut" ? "🦠" : "🌫️";
            const object = this.add.text(x, y, icon, { fontSize: "39px" }).setOrigin(0.5).setDepth(7);
            this.tweens.add({
              targets: object,
              x: x + (index % 2 ? -62 : 62),
              y: y + (index % 2 ? 35 : -35),
              duration: 2100 + index * 260,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
            return object;
          });
          this.stations = (mission.stations || []).map((station, index) => {
            const card = this.add.container(station.x, station.y, [
              this.add.rectangle(0, 0, 138, 82, 0xffffff, 0.94).setStrokeStyle(3, 0x86b378),
              this.add.text(0, -13, station.icon, { fontSize: "30px" }).setOrigin(0.5),
              this.add.text(0, 24, station.label, { fontSize: "13px", color: "#415c3c", fontStyle: "bold", align: "center", wordWrap: { width: 128 } }).setOrigin(0.5),
            ]).setDepth(5);
            return { ...station, card, done: false, index };
          });
          this.stageLabel = this.add.text(28, 22, this.stageName(), {
            fontSize: "19px", color: "#ffffff", fontStyle: "bold",
            backgroundColor: "#365b6b", padding: { x: 12, y: 8 },
          }).setScrollFactor(0).setDepth(10);
          this.message = mission.mode === "clean-air"
            ? "اقترب من محطة الحي واضغط المسافة لإتمام المهمة."
            : mission.objective;
          sceneRef.current = this;
          if (active) setHud(this.getHud("ready"));
          this.game.canvas.setAttribute("aria-label", mission.title);
          this.game.canvas.setAttribute("tabindex", "0");
        }

        drawBackdrop() {
          const graphics = this.add.graphics();
          if (mission.mode === "gut") {
            graphics.fillGradientStyle(0xffefd7, 0xffefd7, 0xf6d8b8, 0xf6d8b8, 1);
            graphics.fillRect(0, 0, WIDTH, HEIGHT);
            graphics.fillStyle(0xe4c89e, 1);
            for (let x = 0; x < WIDTH; x += 96) graphics.fillRect(x, 0, 3, HEIGHT);
            graphics.fillStyle(0xfaf8ee, 1);
            graphics.fillRoundedRect(25, 55, 190, 62, 16);
            graphics.fillRoundedRect(730, 390, 195, 86, 16);
            graphics.fillStyle(0xc29d71, 1);
            graphics.fillRect(0, 492, WIDTH, 48);
            this.add.text(43, 74, "مطبخ آمن", { fontSize: "20px", color: "#725b3c", fontStyle: "bold" });
            this.add.text(755, 408, "طعام نظيف وماء آمن", { fontSize: "15px", color: "#566b48", fontStyle: "bold" });
          } else if (mission.mode === "airway") {
            graphics.fillGradientStyle(0x24445c, 0x24445c, 0x5c7893, 0x5c7893, 1);
            graphics.fillRect(0, 0, WIDTH, HEIGHT);
            graphics.lineStyle(124, 0xe7bbc9, 1);
            graphics.beginPath();
            graphics.moveTo(-20, 270);
            graphics.lineTo(WIDTH + 20, 270);
            graphics.strokePath();
            graphics.lineStyle(78, 0xf5e2e2, 1);
            graphics.beginPath();
            graphics.moveTo(-20, 270);
            graphics.lineTo(WIDTH + 20, 270);
            graphics.strokePath();
            graphics.fillStyle(0xc6f3f5, 0.24);
            for (let x = 115; x < WIDTH; x += 150) graphics.fillCircle(x, 130 + (x % 3) * 40, 35);
            this.add.text(20, 75, "الأنف", { fontSize: "16px", color: "#ffffff", fontStyle: "bold" });
            this.add.text(410, 75, "القصبة الهوائية", { fontSize: "16px", color: "#ffffff", fontStyle: "bold" });
            this.add.text(815, 75, "الرئتان", { fontSize: "16px", color: "#ffffff", fontStyle: "bold" });
          } else {
            graphics.fillGradientStyle(0x9bd5ed, 0x9bd5ed, 0xb9e8c1, 0xb9e8c1, 1);
            graphics.fillRect(0, 0, WIDTH, HEIGHT);
            graphics.fillStyle(0x82bd70, 1);
            graphics.fillRect(0, 370, WIDTH, 170);
            graphics.fillStyle(0xe9d7bd, 1);
            graphics.fillRect(0, 438, WIDTH, 20);
            graphics.fillStyle(0xf6e7c9, 1);
            graphics.fillRect(85, 188, 130, 180);
            graphics.fillStyle(0x93c4d2, 1);
            graphics.fillRect(110, 215, 32, 38);
            graphics.fillRect(157, 215, 32, 38);
            graphics.fillStyle(0x3e8350, 1);
            [[420, 345], [690, 325], [910, 355]].forEach(([x, y]) => {
              graphics.fillRect(x - 7, y, 14, 62);
              graphics.fillCircle(x, y - 11, 33);
            });
            this.add.text(95, 155, "حيّنا", { fontSize: "20px", color: "#4b6450", fontStyle: "bold" });
          }
          graphics.setDepth(0);
        }

        stageName() {
          if (mission.mode === "gut") return "محطة سلامة الغذاء";
          if (mission.mode === "airway") {
            if (this.playerX < 320) return "الهواء يدخل من الأنف";
            if (this.playerX < 660) return "الهواء يمر في القصبة";
            return "الهواء يصل إلى الرئتين";
          }
          return "محطات الهواء النظيف";
        }

        getHud(phase = "running") {
          const progress = mission.mode === "airway"
            ? Math.min(100, Math.round((this.playerX / (WIDTH - 70)) * 100))
            : Math.min(100, Math.round((this.collected / mission.target) * 100));
          return {
            phase,
            score: this.score,
            lives: this.lives,
            timeLeft: this.timeLeft,
            collected: this.collected,
            progress,
            message: this.message,
          };
        }

        publishHud(phase = this.running ? "running" : "ready") {
          if (active) setHud(this.getHud(phase));
        }

        startRun() {
          if (this.ended) {
            this.resetRun();
            return;
          }
          this.running = true;
          activeRef.current = true;
          this.message = mission.mode === "airway"
            ? "انطلق! استخدم الأعلى والأسفل لالتقاط فقاعات الأكسجين."
            : mission.mode === "clean-air"
              ? "تحرّك إلى إحدى المحطات واضغط زر التفاعل."
              : "تحرّك لجمع العادات الصحية، ولا تلمس الجراثيم.";
          this.publishHud("running");
        }

        resetRun() {
          this.running = true;
          this.ended = false;
          this.score = 0;
          this.lives = 5;
          this.timeLeft = 60;
          this.collected = 0;
          this.playerX = 75;
          this.playerY = HEIGHT / 2;
          this.checkpointX = this.playerX;
          this.checkpointY = this.playerY;
          this.player.setPosition(this.playerX, this.playerY).setAlpha(1);
          this.playerAura.setPosition(this.playerX, this.playerY);
          this.collectibles.forEach((item) => {
            item.active = true;
            item.object.setVisible(true).setPosition(item.x, item.y).setAlpha(1);
          });
          this.stations.forEach((station) => {
            station.done = false;
            station.card.setVisible(true).setAlpha(1);
          });
          this.secondAccumulator = 0;
          this.hudAccumulator = 0;
          this.invulnerableUntil = 0;
          controlsRef.current = { ...EMPTY_CONTROLS };
          this.message = mission.objective;
          activeRef.current = true;
          this.publishHud("running");
        }

        endRun(won) {
          this.running = false;
          this.ended = true;
          activeRef.current = false;
          controlsRef.current = { ...EMPTY_CONTROLS };
          this.message = won
            ? mission.mode === "airway"
              ? "وصلت فقاعة الهواء إلى الرئتين! تعرّفت إلى مسار التنفس."
              : "أحسنت! ساعدت في حماية صحة الجهاز."
            : "انتهى الوقت أو المحاولات. راجع المسار ثم أعد المهمة.";
          this.publishHud(won ? "won" : "lost");
        }

        hitHazard() {
          if (this.time.now < this.invulnerableUntil) return;
          this.lives -= 1;
          this.invulnerableUntil = this.time.now + 2000;
          if (mission.mode === "gut") {
            this.timeLeft = Math.max(0, this.timeLeft - 3);
          } else if (mission.mode === "clean-air") {
            this.playerX = this.checkpointX;
            this.playerY = this.checkpointY;
          }
          this.message = this.lives
            ? `تجنّب الملوثات أو الجراثيم؛ بقيت ${this.lives} محاولات.`
            : "انتهت المحاولات. أعد المهمة وحافظ على صحتك.";
          if (!this.lives) this.endRun(false);
          else this.publishHud();
        }

        collectItem(item) {
          if (!item.active) return;
          item.active = false;
          item.object.setVisible(false);
          this.collected += 1;
          this.score += 100;
          this.checkpointX = this.playerX;
          this.checkpointY = this.playerY;
          this.message = mission.mode === "airway"
            ? "التقطت فقاعة هواء؛ تابع طريقك نحو الرئتين."
            : "اختيار صحي! تابع جمع العناصر وتجنّب المخاطر.";
          this.publishHud();
        }

        update(_time, delta) {
          if (!this.running || this.ended) return;
          const dt = Math.min(delta / 1000, 0.05);
          const controls = controlsRef.current;
          if (mission.mode === "airway") {
            this.playerX = Math.min(WIDTH - 58, this.playerX + 78 * dt);
            this.playerX += (Number(controls.right) - Number(controls.left)) * 130 * dt;
            this.playerY += (Number(controls.down) - Number(controls.up)) * 240 * dt;
          } else {
            this.playerX += (Number(controls.right) - Number(controls.left)) * 230 * dt;
            this.playerY += (Number(controls.down) - Number(controls.up)) * 230 * dt;
          }
          this.playerX = Phaser.Math.Clamp(this.playerX, 35, WIDTH - 35);
          this.playerY = Phaser.Math.Clamp(this.playerY, 105, HEIGHT - 38);
          this.player.setPosition(this.playerX, this.playerY);
          this.playerAura.setPosition(this.playerX, this.playerY);
          this.playerAura.setAlpha(this.time.now < this.invulnerableUntil ? 0.25 : 0.75);
          this.player.setAlpha(this.time.now < this.invulnerableUntil ? 0.5 : 1);

          this.collectibles.forEach((item) => {
            const closeEnough = mission.mode === "gut"
              ? Math.abs(this.playerX - item.object.x) < 60 && Math.abs(this.playerY - item.object.y) < 160
              : Phaser.Math.Distance.Between(this.playerX, this.playerY, item.object.x, item.object.y) < 92;
            if (item.active && closeEnough) {
              this.collectItem(item);
            }
          });
          this.hazards.forEach((hazard) => {
            if (Phaser.Math.Distance.Between(this.playerX, this.playerY, hazard.x, hazard.y) < 34) this.hitHazard();
          });

          if (mission.mode === "clean-air" && controls.action) {
            const station = this.stations.find((item) => (
              !item.done && Phaser.Math.Distance.Between(this.playerX, this.playerY, item.x, item.y) < 82
            ));
            if (station) {
              station.done = true;
              station.card.setAlpha(0.35);
              this.collected += 1;
              this.score += 150;
              this.checkpointX = this.playerX;
              this.checkpointY = this.playerY;
              this.message = station.index === 1
                ? "تغطية الفم عند السعال تساعد على تقليل انتشار الرذاذ."
                : "أحسنت! اخترت سلوكاً يساعد على تنفّس هواء أنظف.";
              this.publishHud();
              controlsRef.current.action = false;
            }
          }

          this.secondAccumulator += delta;
          if (this.secondAccumulator >= 1000) {
            this.secondAccumulator -= 1000;
            this.timeLeft -= 1;
            if (this.timeLeft <= 0) {
              this.timeLeft = 0;
              this.endRun(false);
              return;
            }
          }

          if (mission.mode === "airway" && this.playerX >= WIDTH - 70) {
            if (this.collected >= mission.target) this.endRun(true);
            else {
              this.playerX = WIDTH - 80;
              this.message = `اجمع ${mission.target - this.collected} فقاعات أخرى قبل الوصول إلى الرئتين.`;
            }
          } else if (mission.mode !== "airway" && this.collected >= mission.target) {
            this.endRun(true);
          }

          this.hudAccumulator += delta;
          if (this.hudAccumulator >= 450) {
            this.hudAccumulator = 0;
            this.stageLabel.setText(this.stageName());
            this.publishHud();
          }
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: mountRef.current,
        width: WIDTH,
        height: HEIGHT,
        backgroundColor: "#eaf3ed",
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: WIDTH, height: HEIGHT },
        render: { antialias: true, pixelArt: false, roundPixels: true },
        scene: [ScienceMissionScene],
      });
      gameRef.current = game;
    }).catch((error) => {
      console.error("Unable to load Phaser for the grade-four science game.", error);
      if (active) {
        setEngineError("تعذّر تحميل اللعبة. أعد تحميل الصفحة للمحاولة مجدداً.");
        setHud((current) => ({ ...current, phase: "error" }));
      }
    });

    return () => {
      active = false;
      activeRef.current = false;
      controlsRef.current = { ...EMPTY_CONTROLS };
      sceneRef.current = null;
      if (game) game.destroy(true);
      gameRef.current = null;
    };
  }, [mission]);

  if (!mission) return null;

  const start = () => {
    sceneRef.current?.startRun();
    gameRef.current?.canvas?.focus();
  };
  const restart = () => {
    sceneRef.current?.resetRun();
    gameRef.current?.canvas?.focus();
  };
  const controls = ["left", "right", "up", "down"];
  const touchHandlers = Object.fromEntries(controls.map((name) => [name, makeTouchHandlers(controlsRef, name)]));
  const actionHandlers = makeTouchHandlers(controlsRef, "action");

  return (
    <section className="game-card g4-subject-arcade g4-science-mission" aria-label={mission.title}>
      <header className="g4-arcade-heading">
        <span aria-hidden="true">{mission.icon}</span>
        <div><h2>{mission.title}</h2><p>{mission.objective}</p></div>
        <button className="g4-arcade-reset" type="button" onClick={restart} disabled={!sceneRef.current}>إعادة اللعب</button>
      </header>
      <div className="g4-science-hud" aria-live="polite">
        <div><small>النقاط</small><strong>{hud.score}</strong></div>
        <div><small>المحاولات</small><strong>{"❤️".repeat(Math.max(0, hud.lives))}</strong></div>
        <div><small>الوقت</small><strong>{hud.timeLeft} ثانية</strong></div>
        <div><small>{mission.mode === "clean-air" ? "المحطات" : "المهمة"}</small><strong>{hud.collected} / {mission.target}</strong></div>
      </div>
      <div className="g4-science-progress" role="progressbar" aria-label="تقدم المهمة" aria-valuemin="0" aria-valuemax="100" aria-valuenow={hud.progress}>
        <span style={{ width: `${hud.progress}%` }} />
      </div>
      <div className="g4-science-window">
        <div className="g4-science-phaser" ref={mountRef} />
        {hud.phase === "loading" && <div className="g4-science-overlay"><strong>نجهّز اللعبة...</strong></div>}
        {hud.phase === "ready" && (
          <div className="g4-science-overlay">
            <div className="g4-science-overlay-card">
              <span aria-hidden="true">{mission.icon}</span>
              <strong>استعد للمهمة!</strong>
              <p>{mission.objective}</p>
              <button className="g4-arcade-action" type="button" onClick={start}>ابدأ اللعب</button>
            </div>
          </div>
        )}
        {(hud.phase === "won" || hud.phase === "lost") && (
          <div className="g4-science-overlay">
            <div className="g4-science-overlay-card">
              <span aria-hidden="true">{hud.phase === "won" ? "🏆" : "💫"}</span>
              <strong>{hud.phase === "won" ? "أحسنت! نجحت المهمة." : "انتهت الجولة"}</strong>
              <p>{hud.message}</p>
              <button className="g4-arcade-action" type="button" onClick={restart}>العب مرة أخرى</button>
            </div>
          </div>
        )}
        {hud.phase === "error" && <div className="g4-science-overlay"><strong>{engineError}</strong></div>}
      </div>
      <div className="g4-science-touch" dir="ltr" aria-label="أزرار التحكم">
        <div className="g4-science-dpad">
          <button type="button" aria-label="تحرك لأعلى" {...touchHandlers.up}>▲</button>
          <button type="button" aria-label="تحرك لليسار" {...touchHandlers.left}>◀</button>
          <button type="button" aria-label="تحرك لأسفل" {...touchHandlers.down}>▼</button>
          <button type="button" aria-label="تحرك لليمين" {...touchHandlers.right}>▶</button>
        </div>
        {mission.mode === "clean-air" && <button className="g4-science-action" type="button" aria-label="تفاعل مع المحطة" {...actionHandlers}>تفاعل</button>}
      </div>
      <p className="g4-science-instructions">
        الكمبيوتر: الأسهم أو WASD للحركة{mission.mode === "airway" ? " وتوجيه الفقاعة" : ""}.
        {mission.mode === "clean-air" ? " اضغط المسافة أو Enter عند المحطة." : ""}
        الهاتف: استخدم أزرار الاتجاهات{mission.mode === "clean-air" ? " وزر التفاعل." : "."}
      </p>
      <p className="g4-science-message" role="status" aria-live="polite">{hud.message}</p>
    </section>
  );
}

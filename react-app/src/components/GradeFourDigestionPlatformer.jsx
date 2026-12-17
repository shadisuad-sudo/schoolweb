import { useEffect, useRef, useState } from "react";
import digestionIllustration from "../assets/lessons/g4-science/u1-science-l4.jpg";
import heroSpriteUrl from "../assets/lessons/g4-science/digestion-hero.svg";
import "./GradeFourDigestionPlatformer.css";

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 540;
const ZONE_WIDTH = 960;
const WORLD_WIDTH = ZONE_WIDTH * 4;
const TOTAL_PICKUPS = 12;

const zones = [
  { name: "الفم", fact: "يمضغ الطعام ويمتزج باللعاب.", color: 0xffc7ba, accent: 0xff786b, item: "saliva" },
  { name: "المريء", fact: "تدفع العضلات الطعام نحو المعدة.", color: 0xb9e8e1, accent: 0x54b8aa, item: "waves" },
  { name: "المعدة", fact: "تخلط المعدة الطعام وتساعد على هضمه.", color: 0xffd294, accent: 0xf29a4a, item: "juices" },
  { name: "الأمعاء", fact: "يمتص الجسم مواد نافعة إلى الدم.", color: 0xc8e4a2, accent: 0x6bbd76, item: "nutrients" },
];

const pickups = [
  [250, 430, "saliva"], [520, 420, "saliva"], [810, 410, "saliva"],
  [1200, 420, "waves"], [1450, 420, "waves"], [1740, 405, "waves"],
  [2160, 420, "juices"], [2410, 420, "juices"], [2700, 405, "juices"],
  [3120, 420, "nutrients"], [3370, 420, "nutrients"], [3660, 405, "nutrients"],
];

const platforms = [
  [390, 430, 150, 22], [650, 365, 150, 22],
  [1110, 430, 150, 22], [1380, 365, 150, 22], [1640, 425, 150, 22],
  [2070, 430, 150, 22], [2340, 365, 150, 22], [2610, 425, 150, 22],
  [3020, 430, 150, 22], [3300, 365, 150, 22], [3560, 425, 150, 22],
];

const hazards = [
  [710, 475], [1530, 475], [2480, 475], [3410, 475],
];

const initialHud = {
  phase: "loading",
  score: 0,
  lives: 3,
  timeLeft: 90,
  stageIndex: 0,
  collected: 0,
  progress: 0,
  message: "جارٍ تجهيز المغامرة...",
};

function createOrbTexture(scene, key, color, highlight) {
  const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
  graphics.fillStyle(color, 1);
  graphics.fillCircle(18, 18, 15);
  graphics.lineStyle(2, 0xffffff, 0.9);
  graphics.strokeCircle(18, 18, 15);
  graphics.fillStyle(highlight, 0.95);
  graphics.fillCircle(12, 11, 4);
  graphics.generateTexture(key, 36, 36);
  graphics.destroy();
}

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

export default function GradeFourDigestionPlatformer() {
  const mountRef = useRef(null);
  const gameRef = useRef(null);
  const sceneRef = useRef(null);
  const controlsRef = useRef({ left: false, right: false, jump: false });
  const activeGameRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const [hud, setHud] = useState(initialHud);
  const [engineError, setEngineError] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const keyControls = {
      ArrowLeft: "left",
      KeyA: "left",
      ArrowRight: "right",
      KeyD: "right",
      Space: "jump",
      ArrowUp: "jump",
      KeyW: "jump",
    };

    function handleKeyDown(event) {
      if (!activeGameRef.current || event.altKey || event.ctrlKey || event.metaKey || !keyControls[event.code]) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      controlsRef.current[keyControls[event.code]] = true;
    }

    function handleKeyUp(event) {
      if (!activeGameRef.current || event.altKey || event.ctrlKey || event.metaKey || !keyControls[event.code]) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      controlsRef.current[keyControls[event.code]] = false;
    }

    function clearControls() {
      controlsRef.current = { left: false, right: false, jump: false };
    }

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("blur", clearControls);
    return () => {
      activeGameRef.current = false;
      clearControls();
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("blur", clearControls);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let game;

    import("phaser").then(({ default: Phaser }) => {
      if (!active || !mountRef.current) return;

      class DigestiveAdventureScene extends Phaser.Scene {
        constructor() {
          super("digestive-adventure");
          this.running = false;
          this.ended = false;
          this.score = 0;
          this.lives = 3;
          this.timeLeft = 90;
          this.collected = 0;
          this.stageIndex = 0;
          this.checkpointX = 80;
          this.invulnerableUntil = 0;
          this.secondAccumulator = 0;
          this.progressAccumulator = 0;
          this.soundEnabled = soundEnabledRef.current;
        }

        preload() {
          this.load.image("food-hero", heroSpriteUrl);
        }

        create() {
          createOrbTexture(this, "saliva", 0x4ab7df, 0xd7f7ff);
          createOrbTexture(this, "waves", 0x54b8aa, 0xe0fff6);
          createOrbTexture(this, "juices", 0xf29a4a, 0xfff0c3);
          createOrbTexture(this, "nutrients", 0x6bbd76, 0xe7ffd7);
          createOrbTexture(this, "digestive-hazard", 0x9b719f, 0xffd4ee);
          createOrbTexture(this, "spark", 0xffdf77, 0xffffff);

          this.drawWorld();
          this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);

          this.player = this.physics.add.sprite(80, 455, "food-hero");
          this.player.setDepth(10);
          this.player.setSize(46, 58).setOffset(25, 22);
          this.player.setCollideWorldBounds(true);
          this.player.setDragX(850);
          this.player.setMaxVelocity(290, 760);
          this.player.setBounce(0.04);

          this.physics.add.collider(this.player, this.floor);
          this.platformObjects.forEach((platform) => this.physics.add.collider(this.player, platform));

          this.pickupGroup = this.physics.add.group({ allowGravity: false, immovable: true });
          pickups.forEach(([x, y, key]) => {
            const item = this.physics.add.image(x, y, key);
            item.setDepth(6);
            item.setData("spawnX", x);
            item.setData("spawnY", y);
            item.setData("itemType", key);
            item.body.setAllowGravity(false);
            item.body.setImmovable(true);
            this.pickupGroup.add(item);
            this.tweens.add({
              targets: item,
              y: y - 9,
              duration: 720 + (x % 5) * 55,
              ease: "Sine.easeInOut",
              yoyo: true,
              repeat: -1,
            });
          });

          this.hazardGroup = this.physics.add.group({ allowGravity: false, immovable: true });
          hazards.forEach(([x, y], index) => {
            const hazard = this.physics.add.image(x, y, "digestive-hazard");
            hazard.setDepth(7);
            hazard.setScale(1.05);
            hazard.body.setAllowGravity(false);
            hazard.body.setImmovable(true);
            this.hazardGroup.add(hazard);
            this.tweens.add({
              targets: hazard,
              x: x + (index % 2 === 0 ? 75 : -75),
              duration: 1500 + index * 180,
              ease: "Sine.easeInOut",
              yoyo: true,
              repeat: -1,
            });
          });

          this.sparkEmitter = this.add.particles(0, 0, "spark", {
            speed: { min: 45, max: 150 },
            lifespan: 360,
            scale: { start: 0.75, end: 0 },
            quantity: 0,
            emitting: false,
          }).setDepth(12);

          this.physics.add.overlap(this.player, this.pickupGroup, this.collectPickup, undefined, this);
          this.physics.add.collider(this.player, this.hazardGroup, this.hitHazard, undefined, this);

          this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
          this.cameras.main.setScroll(0, 0);
          this.cameras.main.startFollow(this.player, true, 0.09, 0.08);
          this.cameras.main.setDeadzone(300, 180);
          this.physics.world.pause();
          this.publishHud("ready", "اجمع 12 قطرة، تجاوز الموجات، ثم اعبر بوابة الأمعاء.");
          sceneRef.current = this;
          if (active) setHud(this.getHud("ready", "اجمع 12 قطرة، تجاوز الموجات، ثم اعبر بوابة الأمعاء."));
          if (this.sys.game.canvas) {
            this.sys.game.canvas.setAttribute("aria-label", "لعبة أركيد جانبية عن رحلة الطعام");
            this.sys.game.canvas.setAttribute("tabindex", "0");
          }
        }

        drawWorld() {
          const background = this.add.graphics().setDepth(-20);
          zones.forEach((zone, index) => {
            const x = index * ZONE_WIDTH;
            background.fillStyle(zone.color, 1);
            background.fillRect(x, 0, ZONE_WIDTH, VIEW_HEIGHT);
            background.fillStyle(zone.accent, 0.15);
            background.fillEllipse(x + 475, 240, 760, 420);
            background.lineStyle(24, zone.accent, 0.14);
            background.strokeEllipse(x + 465, 250, 670, 350);
            background.lineStyle(12, 0xffffff, 0.13);
            background.strokeEllipse(x + 490, 250, 570, 285);
            for (let bubble = 0; bubble < 9; bubble += 1) {
              const bx = x + 80 + ((bubble * 137) % 790);
              const by = 55 + ((bubble * 83) % 290);
              const radius = 8 + ((bubble * 7) % 15);
              background.fillStyle(0xffffff, 0.22);
              background.fillCircle(bx, by, radius);
            }
            if (index > 0) {
              background.fillStyle(0x5d4160, 0.12);
              background.fillRect(x - 5, 0, 10, VIEW_HEIGHT);
            }
          });

          const groundDecor = this.add.graphics().setDepth(1);
          groundDecor.fillStyle(0x785168, 0.16);
          groundDecor.fillRect(0, 492, WORLD_WIDTH, 48);
          groundDecor.lineStyle(8, 0xffffff, 0.25);
          groundDecor.lineBetween(0, 493, WORLD_WIDTH, 493);

          this.floor = this.add.rectangle(WORLD_WIDTH / 2, 520, WORLD_WIDTH, 40, 0x6c4960).setDepth(2);
          this.physics.add.existing(this.floor, true);

          this.platformObjects = [];
          platforms.forEach(([x, y, width, height], index) => {
            const tint = zones[Math.floor(x / ZONE_WIDTH)].accent;
            const platform = this.add.rectangle(x + width / 2, y + height / 2, width, height, tint)
              .setStrokeStyle(3, 0xffffff, 0.78)
              .setDepth(4);
            this.physics.add.existing(platform, true);
            platform.body.checkCollision.left = false;
            platform.body.checkCollision.right = false;
            platform.body.checkCollision.down = false;
            this.platformObjects.push(platform);
            const shine = this.add.rectangle(x + width / 2, y + 3, width - 18, 4, 0xffffff, 0.58).setDepth(5);
            shine.setAlpha(0.7);
            if (index % 2 === 0) {
              this.add.circle(x + width / 2, y - 12, 5, tint, 0.45).setDepth(3);
            }
          });

          const gateX = WORLD_WIDTH - 72;
          this.add.rectangle(gateX, 433, 38, 118, 0x6bbd76, 0.82)
            .setStrokeStyle(4, 0xffffff, 0.92)
            .setDepth(6);
          this.add.circle(gateX, 392, 16, 0xffdf77, 0.95).setDepth(7);
          this.add.circle(gateX, 392, 7, 0xffffff, 0.95).setDepth(8);
          this.tweens.add({
            targets: this.children.list.slice(-2),
            scale: { from: 0.88, to: 1.1 },
            duration: 850,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
          });
        }

        getHud(phase = "running", message = "") {
          return {
            phase,
            score: this.score,
            lives: this.lives,
            timeLeft: this.timeLeft,
            stageIndex: this.stageIndex,
            collected: this.collected,
            progress: Math.min(100, Math.round((this.player.x / (WORLD_WIDTH - 100)) * 100)),
            message,
          };
        }

        publishHud(phase = this.running ? "running" : "ready", message = "") {
          this.message = message || this.message || "";
          const nextHud = this.getHud(phase, this.message);
          if (active) setHud(nextHud);
        }

        startRun() {
          if (this.ended) {
            this.resetRun();
            return;
          }
          activeGameRef.current = true;
          this.running = true;
          this.physics.world.resume();
          this.message = "انطلق! تحرّك واقفز لتجمع قطرات كل محطة.";
          const audioContext = this.sound.context;
          if (audioContext?.state === "suspended") {
            audioContext.resume().then(
              () => this.playTone(520, 0.12),
              (error) => console.error("Could not enable game audio.", error),
            );
          } else {
            this.playTone(520, 0.12);
          }
          this.publishHud("running");
        }

        resetRun() {
          activeGameRef.current = true;
          this.running = true;
          this.ended = false;
          this.score = 0;
          this.lives = 3;
          this.timeLeft = 90;
          this.collected = 0;
          this.stageIndex = 0;
          this.checkpointX = 80;
          this.invulnerableUntil = 0;
          this.secondAccumulator = 0;
          this.progressAccumulator = 0;
          this.player.setPosition(80, 455);
          this.player.setVelocity(0, 0);
          this.player.setAlpha(1);
          this.pickupGroup.children.iterate((item) => {
            item.enableBody(true, item.getData("spawnX"), item.getData("spawnY"), true, true);
          });
          this.physics.world.resume();
          this.cameras.main.flash(220, 255, 255, 255);
          this.message = "انطلق! تحرّك واقفز لتجمع قطرات كل محطة.";
          this.publishHud("running");
        }

        setSoundEnabled(enabled) {
          this.soundEnabled = enabled;
        }

        playTone(frequency, duration) {
          if (!this.soundEnabled) return;
          const context = this.sound.context;
          if (!context || context.state !== "running") return;
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const now = context.currentTime;
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(frequency, now);
          gain.gain.setValueAtTime(0.055, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(now);
          oscillator.stop(now + duration);
        }

        collectPickup(_player, item) {
          if (!item.active || !item.body.enable) return;
          const zone = zones[Math.min(3, Math.floor(item.x / ZONE_WIDTH))];
          item.disableBody(true, true);
          this.collected += 1;
          this.score += 100;
          this.checkpointX = Math.max(this.checkpointX, item.x - 80);
          this.message = `جمعت ${zone.item === "saliva" ? "قطرة لعاب" : zone.item === "waves" ? "دفعة عضلية" : zone.item === "juices" ? "عصارة هاضمة" : "مادة نافعة"}!`;
          this.sparkEmitter.explode(8, item.x, item.y);
          this.playTone(740, 0.1);
          this.publishHud();
        }

        hitHazard() {
          if (!this.running || this.time.now < this.invulnerableUntil) return;
          this.lives -= 1;
          this.invulnerableUntil = this.time.now + 3200;
          this.player.setPosition(this.checkpointX, 455);
          this.player.setVelocity(0, -260);
          this.player.setTint(0xff9a8b);
          this.time.delayedCall(500, () => this.player.clearTint());
          this.cameras.main.shake(180, 0.006);
          this.message = this.lives > 0
            ? `اصطدمت بموجة هضمية وعُدت إلى بداية المنطقة؛ تبقّت ${this.lives} قلوب.`
            : "انتهت القلوب. أعد المحاولة وتجاوز الموجات بالقفز.";
          this.playTone(190, 0.2);
          if (this.lives <= 0) {
            this.endRun("lost");
          } else {
            this.publishHud();
          }
        }

        endRun(result) {
          activeGameRef.current = false;
          controlsRef.current = { left: false, right: false, jump: false };
          this.running = false;
          this.ended = true;
          this.physics.world.pause();
          this.message = result === "won"
            ? "أكملت الرحلة وجمعت المغذيات حتى الأمعاء!"
            : "حاول مرة أخرى؛ القفز يساعدك على تجاوز الموجات.";
          if (result === "won") {
            this.cameras.main.flash(450, 255, 240, 180);
            this.sparkEmitter.explode(36, this.player.x, this.player.y);
            this.playTone(880, 0.28);
          }
          this.publishHud(result);
        }

        update(_time, delta) {
          if (!this.running || this.ended) return;

          const controls = controlsRef.current;
          const left = controls.left;
          const right = controls.right;
          const jump = controls.jump;
          const direction = Number(right) - Number(left);
          this.player.setVelocityX(direction * 255);
          this.pickupGroup.children.iterate((item) => {
            if (
              item.active &&
              item.body.enable &&
              Math.abs(this.player.x - item.x) < 55 &&
              Math.abs(this.player.y - item.y) < 210
            ) {
              this.collectPickup(this.player, item);
            }
          });
          if (direction !== 0) this.player.setFlipX(direction < 0);
          const grounded = this.player.body.blocked.down || this.player.body.touching.down || this.player.body.onFloor();
          if (jump && !this.jumpWasHeld && grounded) {
            this.player.setVelocityY(-640);
            this.message = "قفزة ناجحة! تجاوز الموجات واجمع القطرات.";
            this.publishHud();
            this.playTone(340, 0.08);
          }
          this.jumpWasHeld = jump;
          if (Math.abs(this.player.body.velocity.x) > 20 && grounded) {
            this.player.setAngle(Math.sin(_time / 70) * 3);
          } else if (grounded) {
            this.player.setAngle(0);
          }

          this.secondAccumulator += delta;
          if (this.secondAccumulator >= 1000) {
            this.secondAccumulator -= 1000;
            this.timeLeft -= 1;
            if (this.timeLeft <= 0) {
              this.timeLeft = 0;
              this.message = "انتهى الوقت قبل الوصول إلى الأمعاء.";
              this.endRun("lost");
              return;
            }
            this.publishHud();
          }

          this.progressAccumulator += delta;
          if (this.progressAccumulator >= 450) {
            this.progressAccumulator = 0;
            this.publishHud();
          }

          const nextStage = Math.min(3, Math.floor(this.player.x / ZONE_WIDTH));
          if (nextStage > this.stageIndex) {
            this.stageIndex = nextStage;
            this.checkpointX = nextStage * ZONE_WIDTH + 55;
            this.message = `وصلت إلى ${zones[nextStage].name}. ${zones[nextStage].fact}`;
            this.cameras.main.flash(200, 255, 255, 255);
            this.playTone(580 + nextStage * 70, 0.12);
            this.publishHud();
          }

          if (this.player.x >= WORLD_WIDTH - 98) {
            if (this.collected === TOTAL_PICKUPS) {
              this.endRun("won");
            } else {
              this.player.setX(WORLD_WIDTH - 130);
              this.player.setVelocityX(-140);
              this.message = `ما زالت هناك ${TOTAL_PICKUPS - this.collected} قطرات. ارجع واجمعها قبل بوابة الأمعاء.`;
              this.publishHud();
            }
          }
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: mountRef.current,
        width: VIEW_WIDTH,
        height: VIEW_HEIGHT,
        backgroundColor: "#f7e5df",
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
          width: VIEW_WIDTH,
          height: VIEW_HEIGHT,
        },
        physics: {
          default: "arcade",
          arcade: { gravity: { y: 1150 }, debug: false },
        },
        render: { antialias: true, pixelArt: false, roundPixels: true },
        scene: [DigestiveAdventureScene],
      });
      gameRef.current = game;
    }).catch((error) => {
      console.error("Unable to load Phaser for the digestion game.", error);
      if (active) {
        setEngineError("تعذّر تحميل اللعبة. أعد تحميل الصفحة للمحاولة مجدداً.");
        setHud((current) => ({ ...current, phase: "error" }));
      }
    });

    return () => {
      active = false;
      activeGameRef.current = false;
      controlsRef.current = { left: false, right: false, jump: false };
      sceneRef.current = null;
      if (game) game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  function startGame() {
    sceneRef.current?.startRun();
    gameRef.current?.canvas?.focus();
  }

  function restartGame() {
    sceneRef.current?.resetRun();
    gameRef.current?.canvas?.focus();
  }

  function toggleSound() {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    sceneRef.current?.setSoundEnabled(next);
  }

  const currentZone = zones[hud.stageIndex] ?? zones[0];
  const leftHandlers = makeTouchHandlers(controlsRef, "left");
  const rightHandlers = makeTouchHandlers(controlsRef, "right");
  const jumpHandlers = makeTouchHandlers(controlsRef, "jump");

  return (
    <section className="game-card g4-subject-arcade g4-digestive-adventure" aria-label="مغامرة رحلة الطعام">
      <header className="g4-arcade-heading">
        <span aria-hidden="true">🍓</span>
        <div>
          <h2>مغامرة رحلة الطعام</h2>
          <p>اقفز فوق الموجات، واجمع القطرات من الفم حتى الأمعاء.</p>
        </div>
        <button className="g4-arcade-reset" type="button" onClick={restartGame} disabled={!sceneRef.current}>إعادة اللعب</button>
      </header>

      <div className="g4-digestive-hud" aria-live="polite">
        <div><small>النقاط</small><strong>{hud.score}</strong></div>
        <div><small>القلوب</small><strong aria-label={`${hud.lives} قلوب`}>{"❤️".repeat(Math.max(0, hud.lives))}</strong></div>
        <div><small>الوقت</small><strong>{hud.timeLeft} ثانية</strong></div>
        <div><small>القطرات</small><strong>{hud.collected} / {TOTAL_PICKUPS}</strong></div>
      </div>
      <div className="g4-digestive-distance" role="progressbar" aria-label="التقدم نحو بوابة الأمعاء" aria-valuemin="0" aria-valuemax="100" aria-valuenow={hud.progress}>
        <span style={{ width: `${hud.progress}%` }} />
      </div>

      <div className="g4-digestive-game-window">
        <div className="g4-digestive-phaser" ref={mountRef} />
        {hud.phase === "loading" && (
          <div className="g4-digestive-overlay">
            <div className="g4-digestive-overlay-card">
              <span className="g4-digestive-loader" aria-hidden="true">🍓</span>
              <strong>نجهّز المغامرة...</strong>
            </div>
          </div>
        )}
        {hud.phase === "ready" && (
          <div className="g4-digestive-overlay">
            <div className="g4-digestive-overlay-card">
              <img src={digestionIllustration} alt="" />
              <div>
                <strong>هل أنت مستعد للرحلة؟</strong>
                <p>اجمع 12 قطرة، اقفز فوق الموجات المتحركة، ثم اعبر البوابة قبل انتهاء الوقت.</p>
                <button className="g4-arcade-action" type="button" onClick={startGame}>ابدأ المغامرة</button>
              </div>
            </div>
          </div>
        )}
        {(hud.phase === "won" || hud.phase === "lost") && (
          <div className="g4-digestive-overlay">
            <div className="g4-digestive-overlay-card g4-digestive-result">
              <span aria-hidden="true">{hud.phase === "won" ? "🏆" : "💫"}</span>
              <strong>{hud.phase === "won" ? "أحسنت! وصلت إلى الأمعاء." : "انتهت الجولة"}</strong>
              <p>{hud.phase === "won" ? `جمعت ${hud.score} نقطة وتعرّفت إلى محطات الهضم.` : "تدرّب على القفز وتجاوز الموجات، ثم حاول من جديد."}</p>
              <button className="g4-arcade-action" type="button" onClick={restartGame}>العب مرة أخرى</button>
            </div>
          </div>
        )}
        {hud.phase === "error" && (
          <div className="g4-digestive-overlay">
            <div className="g4-digestive-overlay-card"><strong>{engineError}</strong></div>
          </div>
        )}
      </div>

      <div className="g4-digestive-stage-card">
        <span aria-hidden="true">{currentZone.item === "saliva" ? "💧" : currentZone.item === "waves" ? "↕️" : currentZone.item === "juices" ? "🌀" : "✨"}</span>
        <div><strong>المحطة: {currentZone.name}</strong><p>{currentZone.fact}</p></div>
        <button className="g4-digestive-sound" type="button" onClick={toggleSound} aria-pressed={soundEnabled}>
          {soundEnabled ? "🔊 الصوت" : "🔇 الصوت"}
        </button>
      </div>

      <div className="g4-digestive-touch-controls" dir="ltr" aria-label="أزرار التحكم باللمس">
        <div>
          <button type="button" aria-label="تحرك إلى اليسار" {...leftHandlers}>◀</button>
          <button type="button" aria-label="تحرك إلى اليمين" {...rightHandlers}>▶</button>
        </div>
        <button type="button" aria-label="اقفز" {...jumpHandlers}>اقفز</button>
      </div>
      <p className="g4-digestive-instructions">الكمبيوتر: الأسهم أو A و D للحركة، والمسافة للقفز. الهاتف: اضغط مطولاً على أزرار الحركة والقفز.</p>
      <p className="g4-digestive-live-message" role="status" aria-live="polite">{hud.message}</p>
    </section>
  );
}

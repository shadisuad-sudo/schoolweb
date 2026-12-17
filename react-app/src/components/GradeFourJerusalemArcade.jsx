import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import marketIllustration from "../assets/lessons/g4-arabic/u1-arabic-l2.jpg";
import "./GradeFourJerusalemArcade.css";

const TILE_SIZE = 48;
const VIEW_COLUMNS = 11;
const VIEW_ROWS = 9;
const MARKET_COLUMNS = 17;
const MARKET_ROWS = 13;
const PLAYER_RADIUS = 11;
const PLAYER_SPEED = 112;
const PLAYER_START = { x: 1, y: 1 };
const CANVAS_WIDTH = VIEW_COLUMNS * TILE_SIZE;
const CANVAS_HEIGHT = VIEW_ROWS * TILE_SIZE;
const AUDIO_FREQUENCIES = { start: 440, talk: 620, hit: 180, arrive: 880 };

function createMarketMap(start, goal, stalls) {
  const rows = Array.from({ length: MARKET_ROWS }, () => Array(MARKET_COLUMNS).fill("."));
  stalls.forEach((stall) => {
    for (let row = stall.y; row < stall.y + stall.height; row += 1) {
      for (let column = stall.x; column < stall.x + stall.width; column += 1) {
        rows[row][column] = "#";
      }
    }
  });
  rows[start.y][start.x] = "S";
  rows[goal.y][goal.x] = "G";
  return rows.map((row) => row.join(""));
}

const firstMarketStalls = [
  { x: 3, y: 2, width: 2, height: 2, type: "produce", awning: "#b85c42" },
  { x: 10, y: 3, width: 3, height: 1, type: "textiles", awning: "#496a82" },
  { x: 6, y: 2, width: 2, height: 1, type: "pottery", awning: "#8e5940" },
  { x: 8, y: 8, width: 2, height: 1, type: "spices", awning: "#c78b3d" },
  { x: 12, y: 9, width: 2, height: 2, type: "pottery", awning: "#8f5643" },
  { x: 2, y: 7, width: 1, height: 2, type: "produce", awning: "#728747" },
  { x: 10, y: 6, width: 2, height: 1, type: "textiles", awning: "#507384" },
];

const secondMarketStalls = [
  { x: 3, y: 3, width: 2, height: 2, type: "produce", awning: "#71894b" },
  { x: 8, y: 2, width: 3, height: 1, type: "textiles", awning: "#a84f3b" },
  { x: 5, y: 8, width: 2, height: 2, type: "pottery", awning: "#7a6050" },
  { x: 10, y: 9, width: 2, height: 1, type: "spices", awning: "#c9903d" },
  { x: 2, y: 5, width: 1, height: 2, type: "textiles", awning: "#536d91" },
  { x: 6, y: 5, width: 2, height: 1, type: "produce", awning: "#a9543b" },
  { x: 7, y: 10, width: 2, height: 1, type: "pottery", awning: "#8a5944" },
];

const thirdMarketStalls = [
  { x: 3, y: 2, width: 2, height: 2, type: "textiles", awning: "#536d91" },
  { x: 8, y: 4, width: 2, height: 2, type: "produce", awning: "#a74f39" },
  { x: 5, y: 8, width: 2, height: 1, type: "spices", awning: "#c89137" },
  { x: 13, y: 5, width: 2, height: 2, type: "pottery", awning: "#875646" },
  { x: 7, y: 2, width: 2, height: 1, type: "produce", awning: "#738848" },
  { x: 2, y: 7, width: 2, height: 1, type: "pottery", awning: "#a95c42" },
  { x: 14, y: 8, width: 1, height: 2, type: "textiles", awning: "#4c6c84" },
];

const levels = [
  {
    name: "اسأل بائع الزيتون",
    goal: "النافورة",
    goalKind: "fountain",
    instructions: "اذهبوا إلى بائع الزيتون واسألوه عن الطريق إلى النافورة.",
    clue: "قال البائع: اصعدوا إلى الساحة الشمالية، ثم اتجهوا شرقاً حتى النافورة.",
    npc: { x: 5, y: 4, name: "بائع الزيتون", icon: "🫒", shirt: "#a95037" },
    stalls: firstMarketStalls,
    map: createMarketMap({ x: 1, y: 1 }, { x: 15, y: 1 }, firstMarketStalls),
    cart: { y: 7, from: 3, to: 10.5, pace: 0.65 },
    pedestrian: { y: 5, from: 5, to: 9, pace: 0.55, shirt: "#72538c" },
    rugs: [{ x: 6, y: 4, width: 2, color: "#b65d43" }],
    lanterns: [{ x: 7, y: 2 }, { x: 7, y: 6 }, { x: 14, y: 7 }],
  },
  {
    name: "اسأل بائعة الأقمشة",
    goal: "بوابة السوق",
    goalKind: "gate",
    instructions: "ابحثوا عن بائعة الأقمشة، واسألوها كيف تعودون إلى بوابة السوق.",
    clue: "قالت البائعة: اصعدوا شمالاً حتى الساحة، ثم اتجهوا شرقاً إلى البوابة.",
    npc: { x: 13, y: 9, name: "بائعة الأقمشة", icon: "🧵", shirt: "#72538c", headCover: "#654b87" },
    stalls: secondMarketStalls,
    map: createMarketMap({ x: 1, y: 11 }, { x: 15, y: 1 }, secondMarketStalls),
    cart: { y: 6, from: 3, to: 9.5, pace: 0.7 },
    pedestrian: { y: 7, from: 8, to: 12, pace: 0.6, shirt: "#a95037" },
    rugs: [{ x: 11, y: 4, width: 2, color: "#8a5973" }],
    lanterns: [{ x: 6, y: 1 }, { x: 6, y: 6 }, { x: 14, y: 5 }],
  },
  {
    name: "العودة إلى البوابة",
    goal: "بوابة السوق",
    goalKind: "gate",
    instructions: "اسألوا بائع التوابل عن أقصر طريق، ثم عودوا إلى البوابة قبل نفاد الوقت.",
    clue: "قال البائع: اتجهوا غرباً عبر الساحة، ثم اصعدوا شمالاً إلى البوابة.",
    npc: { x: 11, y: 9, name: "بائع التوابل", icon: "🧂", shirt: "#ae672b" },
    stalls: thirdMarketStalls,
    map: createMarketMap({ x: 15, y: 11 }, { x: 1, y: 1 }, thirdMarketStalls),
    cart: { y: 7, from: 4, to: 11, pace: 0.75 },
    pedestrian: { y: 3, from: 6, to: 12, pace: 0.6, shirt: "#28766a" },
    rugs: [{ x: 6, y: 6, width: 2, color: "#9b5440" }],
    lanterns: [{ x: 7, y: 1 }, { x: 7, y: 6 }, { x: 11, y: 7 }],
    timeLimit: 55,
  },
];

const directionKeys = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  e: "interact",
  E: "interact",
};

function findCell(map, marker) {
  for (let row = 0; row < map.length; row += 1) {
    const column = map[row].indexOf(marker);
    if (column !== -1) return { x: column, y: row };
  }
  return PLAYER_START;
}

function getTileCenter(cell) {
  return {
    x: (cell.x + 0.5) * TILE_SIZE,
    y: (cell.y + 0.5) * TILE_SIZE,
  };
}

function isBlocked(map, x, y) {
  const points = [
    [x - PLAYER_RADIUS, y - PLAYER_RADIUS],
    [x + PLAYER_RADIUS, y - PLAYER_RADIUS],
    [x - PLAYER_RADIUS, y + PLAYER_RADIUS],
    [x + PLAYER_RADIUS, y + PLAYER_RADIUS],
  ];
  return points.some(([pointX, pointY]) => {
    const column = Math.floor(pointX / TILE_SIZE);
    const row = Math.floor(pointY / TILE_SIZE);
    return row < 0
      || row >= map.length
      || column < 0
      || column >= map[row].length
      || map[row][column] === "#";
  });
}

function drawFloor(context, x, y, row, column) {
  context.fillStyle = "#d7c3a2";
  context.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  const seed = row * 37 + column * 19;
  for (let stone = 0; stone < 5; stone += 1) {
    const stoneX = x + 3 + ((seed + stone * 17) % 37);
    const stoneY = y + 3 + ((seed * 3 + stone * 13) % 37);
    context.fillStyle = stone % 2 === 0 ? "rgba(255, 247, 227, 0.24)" : "rgba(107, 78, 53, 0.11)";
    context.beginPath();
    context.ellipse(stoneX, stoneY, 2 + (stone % 2), 1.5, 0.2, 0, Math.PI * 2);
    context.fill();
  }
}

function drawRug(context, rug) {
  const x = rug.x * TILE_SIZE;
  const y = rug.y * TILE_SIZE + 10;
  const width = rug.width * TILE_SIZE;
  context.fillStyle = "rgba(63, 43, 31, 0.18)";
  context.fillRect(x + 4, y + 4, width, 25);
  context.fillStyle = rug.color;
  context.fillRect(x, y, width, 24);
  context.strokeStyle = "#e5c27e";
  context.lineWidth = 2;
  context.strokeRect(x + 4, y + 3, width - 8, 18);
  for (let stitch = 12; stitch < width - 8; stitch += 14) {
    context.beginPath();
    context.moveTo(x + stitch, y + 6);
    context.lineTo(x + stitch + 4, y + 12);
    context.lineTo(x + stitch, y + 18);
    context.stroke();
  }
}

function drawStall(context, stall, time) {
  const x = stall.x * TILE_SIZE;
  const y = stall.y * TILE_SIZE;
  const width = stall.width * TILE_SIZE;
  const height = stall.height * TILE_SIZE;
  const awningHeight = Math.min(20, height * 0.36);
  const counterY = y + height * 0.57;

  context.fillStyle = "rgba(61, 43, 29, 0.25)";
  context.fillRect(x + 7, y + height - 2, width - 2, 8);
  context.fillStyle = "#73503a";
  context.fillRect(x + 5, y + awningHeight, width - 10, height - awningHeight - 3);
  context.fillStyle = "#c29c71";
  context.fillRect(x + 8, counterY, width - 16, Math.max(12, height * 0.25));

  context.fillStyle = stall.awning;
  context.fillRect(x + 1, y + 3, width - 2, awningHeight);
  for (let stripe = 0; stripe < Math.floor(width / 24); stripe += 1) {
    if (stripe % 2 === 0) {
      context.fillStyle = "rgba(255, 242, 213, 0.62)";
      context.fillRect(x + 4 + stripe * 24, y + 4, 12, awningHeight - 2);
    }
  }

  context.fillStyle = "#4f3a2c";
  context.fillRect(x + 8, y + awningHeight, 3, height - awningHeight);
  context.fillRect(x + width - 11, y + awningHeight, 3, height - awningHeight);
  context.fillStyle = "#60432f";
  context.fillRect(x + 5, counterY + Math.max(12, height * 0.25), width - 10, 4);

  if (stall.type === "produce") {
    const fruit = ["#c3432f", "#e7b13f", "#6f8e42", "#cf7850"];
    const fruitCount = Math.max(2, Math.floor(width / 22));
    Array.from({ length: fruitCount }, (_, index) => fruit[index % fruit.length]).forEach((color, index) => {
      const fruitX = x + width * (index + 1) / (fruitCount + 1);
      const fruitY = counterY - 5 + Math.sin(time * 2 + index) * 0.8;
      context.fillStyle = color;
      context.beginPath();
      context.arc(fruitX, fruitY, 5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#526b3c";
      context.fillRect(fruitX - 1, fruitY - 7, 2, 3);
    });
  } else if (stall.type === "textiles") {
    const clothColors = ["#d7ad60", "#8d4e54", "#426e80", "#e2d2ad"];
    const clothCount = Math.max(2, Math.floor(width / 24));
    Array.from({ length: clothCount }, (_, index) => clothColors[index % clothColors.length]).forEach((color, index) => {
      const clothX = x + 8 + index * (width - 26) / Math.max(1, clothCount - 1);
      context.fillStyle = color;
      context.fillRect(clothX, y + awningHeight + 4, 13, Math.max(10, height * 0.22));
      context.fillStyle = "rgba(255,255,255,0.22)";
      context.fillRect(clothX + 3, y + awningHeight + 4, 2, Math.max(10, height * 0.22));
    });
  } else if (stall.type === "spices") {
    const spiceColors = ["#c64c2e", "#d9a332", "#647a3d", "#8a5942"];
    const spiceCount = Math.max(2, Math.floor(width / 22));
    Array.from({ length: spiceCount }, (_, index) => spiceColors[index % spiceColors.length]).forEach((color, index) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x + width * (index + 1) / (spiceCount + 1), counterY - 3, 5, Math.PI, 0);
      context.fill();
    });
  } else {
    const potCount = Math.max(2, Math.floor(width / 32));
    for (let pot = 0; pot < potCount; pot += 1) {
      const potX = x + width * (pot + 1) / (potCount + 1);
      const potY = counterY - 5;
      context.fillStyle = pot % 2 ? "#a6543d" : "#d29b62";
      context.beginPath();
      context.ellipse(potX, potY, 7, 8, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#6b4737";
      context.fillRect(potX - 4, potY - 8, 8, 3);
    }
  }
}

function drawPerson(context, x, y, time, options = {}) {
  const { shirt = "#28766a", trousers = "#33455a", skin = "#e7b78d", hair = "#3e2d24", blink = false } = options;
  if (blink && Math.floor(time * 12) % 2 === 0) return;
  const step = Math.sin(time * 9) * 2;
  const bob = Math.abs(Math.sin(time * 9)) * 1.5;

  context.fillStyle = "rgba(58, 42, 30, 0.24)";
  context.beginPath();
  context.ellipse(x, y + 17, 14, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = trousers;
  context.lineWidth = 5;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(x - 4, y + 6);
  context.lineTo(x - 5 + step, y + 15);
  context.moveTo(x + 4, y + 6);
  context.lineTo(x + 5 - step, y + 15);
  context.stroke();
  context.fillStyle = "#302b29";
  context.fillRect(x - 10 + step, y + 13, 7, 3);
  context.fillRect(x + 3 - step, y + 13, 7, 3);

  context.strokeStyle = shirt;
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x - 8, y - 10 + bob);
  context.lineTo(x - 13, y - 1 + bob + step * 0.4);
  context.moveTo(x + 8, y - 10 + bob);
  context.lineTo(x + 13, y - 1 + bob - step * 0.4);
  context.stroke();
  context.fillStyle = shirt;
  context.beginPath();
  context.roundRect(x - 9, y - 16 + bob, 18, 24, 5);
  context.fill();
  context.fillStyle = options.apron || "rgba(255, 229, 187, 0.55)";
  context.fillRect(x - 4, y - 8 + bob, 8, 13);
  context.fillStyle = skin;
  context.fillRect(x - 2, y - 19 + bob, 4, 5);
  context.beginPath();
  context.arc(x, y - 24 + bob, 8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = hair;
  context.beginPath();
  context.arc(x, y - 27 + bob, 8, Math.PI, Math.PI * 2);
  context.fill();
  context.fillRect(x - 8, y - 27 + bob, 4, 6);
  context.fillRect(x + 4, y - 27 + bob, 4, 6);
  if (options.headCover) {
    context.fillStyle = options.headCover;
    context.beginPath();
    context.arc(x, y - 27 + bob, 9, Math.PI, Math.PI * 2);
    context.fill();
    context.fillRect(x - 9, y - 27 + bob, 3, 10);
    context.fillRect(x + 6, y - 27 + bob, 3, 10);
  }
  context.fillStyle = "#372b26";
  context.fillRect(x - 3, y - 24 + bob, 1.5, 1.5);
  context.fillRect(x + 2, y - 24 + bob, 1.5, 1.5);
}

function drawVendor(context, level, game, reducedMotion) {
  const position = getTileCenter(level.npc);
  const bob = reducedMotion ? 0 : Math.sin(game.time * 4) * 2;
  context.fillStyle = "rgba(255, 226, 154, 0.28)";
  context.beginPath();
  context.ellipse(position.x, position.y + 2, 27, 21, 0, 0, Math.PI * 2);
  context.fill();
  drawPerson(context, position.x, position.y + bob, game.time, {
    shirt: level.npc.shirt,
    apron: "#ead6af",
    hair: level.npc.hair || "#3e2d24",
    headCover: level.npc.headCover,
  });

  if (game.nearNpc && !game.talked) {
    context.fillStyle = "#fff8e9";
    context.beginPath();
    context.roundRect(position.x - 19, position.y - 53 + bob, 38, 24, 8);
    context.fill();
    context.fillStyle = "#713e26";
    context.font = "bold 13px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("E", position.x, position.y - 41 + bob);
  }
}

function drawCart(context, x, y, time) {
  const bob = Math.sin(time * 5) * 0.8;
  context.strokeStyle = "#4c382a";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x + 16, y + 2 + bob);
  context.lineTo(x + 26, y + 10 + bob);
  context.stroke();
  context.fillStyle = "rgba(54, 38, 26, 0.22)";
  context.beginPath();
  context.ellipse(x, y + 15, 23, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#8c5836";
  context.fillRect(x - 19, y - 8 + bob, 37, 20);
  context.fillStyle = "#ba8350";
  context.fillRect(x - 18, y - 7 + bob, 35, 7);
  context.strokeStyle = "#5b3e2b";
  context.lineWidth = 2;
  context.strokeRect(x - 18, y - 8 + bob, 36, 20);
  context.fillStyle = "#392f29";
  context.beginPath();
  context.arc(x - 11, y + 13, 5, 0, Math.PI * 2);
  context.arc(x + 11, y + 13, 5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#bd4f36";
  context.beginPath();
  context.arc(x - 8, y - 10 + bob, 5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#d8a43a";
  context.beginPath();
  context.arc(x + 2, y - 11 + bob, 5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#678046";
  context.beginPath();
  context.arc(x + 11, y - 9 + bob, 4, 0, Math.PI * 2);
  context.fill();
}

function drawFountain(context, x, y, time, reducedMotion) {
  const splash = reducedMotion ? 0 : Math.sin(time * 5) * 2;
  context.fillStyle = "rgba(44, 96, 95, 0.2)";
  context.beginPath();
  context.ellipse(x, y + 8, 27, 17, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#957957";
  context.beginPath();
  context.ellipse(x, y + 4, 25, 15, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#62aeb0";
  context.beginPath();
  context.ellipse(x, y + 2, 19, 10, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#c8a373";
  context.fillRect(x - 4, y - 10, 8, 13);
  context.fillStyle = "#83d1cf";
  context.beginPath();
  context.ellipse(x, y - 12 - splash, 4, 8, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.8)";
  context.fillRect(x - 13, y, 5, 2);
  context.fillRect(x + 8, y + 5, 5, 2);
}

function drawGate(context, x, y) {
  context.fillStyle = "rgba(76, 51, 34, 0.2)";
  context.beginPath();
  context.ellipse(x, y + 13, 28, 8, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#b3936a";
  context.fillRect(x - 23, y - 19, 46, 37);
  context.fillStyle = "#754d35";
  context.beginPath();
  context.moveTo(x - 13, y + 17);
  context.lineTo(x - 13, y - 1);
  context.arc(x, y - 1, 13, Math.PI, 0);
  context.lineTo(x + 13, y + 17);
  context.closePath();
  context.fill();
  context.fillStyle = "#5c3a2b";
  context.fillRect(x - 8, y + 5, 16, 12);
  context.fillStyle = "#e6ce9d";
  context.fillRect(x - 3, y + 1, 2, 2);
}

function drawLantern(context, lantern, time, reducedMotion) {
  const position = getTileCenter(lantern);
  const sway = reducedMotion ? 0 : Math.sin(time * 1.8 + lantern.x) * 1.5;
  const glow = context.createRadialGradient(position.x + sway, position.y, 2, position.x + sway, position.y, 27);
  glow.addColorStop(0, "rgba(255, 207, 109, 0.24)");
  glow.addColorStop(1, "rgba(255, 207, 109, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(position.x + sway, position.y, 27, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#674a34";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(position.x + sway, position.y - 20);
  context.lineTo(position.x + sway, position.y - 8);
  context.stroke();
  context.fillStyle = "#b97536";
  context.beginPath();
  context.moveTo(position.x - 6 + sway, position.y - 8);
  context.lineTo(position.x + 6 + sway, position.y - 8);
  context.lineTo(position.x + 4 + sway, position.y + 3);
  context.lineTo(position.x - 4 + sway, position.y + 3);
  context.closePath();
  context.fill();
  context.fillStyle = "#ffe1a0";
  context.fillRect(position.x - 2 + sway, position.y - 5, 4, 6);
}

function drawMarket(context, level, game, reducedMotion) {
  context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.fillStyle = "#b59a76";
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const worldWidth = level.map[0].length * TILE_SIZE;
  const worldHeight = level.map.length * TILE_SIZE;
  const cameraX = Math.max(0, Math.min(worldWidth - CANVAS_WIDTH, game.x - CANVAS_WIDTH / 2));
  const cameraY = Math.max(0, Math.min(worldHeight - CANVAS_HEIGHT, game.y - CANVAS_HEIGHT / 2));
  context.save();
  context.translate(-cameraX, -cameraY);

  level.map.forEach((line, row) => {
    line.split("").forEach((_, column) => {
      const x = column * TILE_SIZE;
      const y = row * TILE_SIZE;
      drawFloor(context, x, y, row, column);
    });
  });

  level.rugs.forEach((rug) => drawRug(context, rug));
  level.stalls.forEach((stall) => drawStall(context, stall, game.time));
  level.lanterns.forEach((lantern) => drawLantern(context, lantern, game.time, reducedMotion));

  const target = getTileCenter(findCell(level.map, "G"));
  const pulse = reducedMotion ? 0 : Math.sin(game.time * 4) * 3;
  context.fillStyle = "rgba(255, 238, 175, 0.45)";
  context.beginPath();
  context.arc(target.x, target.y, 22 + pulse, 0, Math.PI * 2);
  context.fill();
  if (level.goalKind === "fountain") drawFountain(context, target.x, target.y, game.time, reducedMotion);
  else drawGate(context, target.x, target.y);

  const cartRange = (level.cart.to - level.cart.from) * TILE_SIZE / 2;
  const cartMiddle = (level.cart.to + level.cart.from + 1) * TILE_SIZE / 2;
  const cartX = cartMiddle + Math.sin(game.time * level.cart.pace) * cartRange;
  const cartY = (level.cart.y + 0.5) * TILE_SIZE;
  const pedestrianRange = (level.pedestrian.to - level.pedestrian.from) * TILE_SIZE / 2;
  const pedestrianMiddle = (level.pedestrian.to + level.pedestrian.from + 1) * TILE_SIZE / 2;
  const pedestrianX = pedestrianMiddle + Math.sin(game.time * level.pedestrian.pace) * pedestrianRange;
  const pedestrianY = (level.pedestrian.y + 0.5) * TILE_SIZE;
  drawPerson(context, pedestrianX, pedestrianY, game.time, {
    shirt: level.pedestrian.shirt,
    trousers: "#48505a",
    hair: "#493c32",
  });
  drawCart(context, cartX, cartY, game.time);
  drawVendor(context, level, game, reducedMotion);
  drawPerson(context, game.x, game.y, game.time, {
    shirt: "#28766a",
    trousers: "#394c5b",
    hair: "#40342a",
    blink: game.invulnerable > 0,
  });

  context.restore();

  const miniScale = Math.min(68 / worldWidth, 48 / worldHeight);
  const miniWidth = worldWidth * miniScale;
  const miniHeight = worldHeight * miniScale;
  const miniLeft = CANVAS_WIDTH - miniWidth - 14;
  const miniTop = 13;
  context.fillStyle = "rgba(50, 36, 24, 0.76)";
  context.fillRect(miniLeft - 5, miniTop - 5, miniWidth + 10, miniHeight + 10);
  level.map.forEach((line, row) => {
    [...line].forEach((tile, column) => {
      if (tile === "#") {
        context.fillStyle = "#a37b58";
        context.fillRect(miniLeft + column * TILE_SIZE * miniScale, miniTop + row * TILE_SIZE * miniScale, TILE_SIZE * miniScale, TILE_SIZE * miniScale);
      }
    });
  });
  const miniTarget = getTileCenter(findCell(level.map, "G"));
  context.fillStyle = "#ffd166";
  context.beginPath();
  context.arc(miniLeft + miniTarget.x * miniScale, miniTop + miniTarget.y * miniScale, 3, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#4dd0e1";
  context.beginPath();
  context.arc(miniLeft + game.x * miniScale, miniTop + game.y * miniScale, 3, 0, Math.PI * 2);
  context.fill();
}

function MarketControls({ onPress, onRelease, disabled }) {
  const button = (direction, label, arrow, row, column) => (
    <button
      type="button"
      className="g4-market-dpad-button"
      key={direction}
      style={{ gridRow: row, gridColumn: column }}
      disabled={disabled}
      aria-label={`تحرك ${label}`}
      onPointerDown={(event) => onPress(event, direction)}
      onPointerUp={(event) => onRelease(event, direction)}
      onPointerCancel={() => onRelease(null, direction)}
      onLostPointerCapture={() => onRelease(null, direction)}
    >
      <span aria-hidden="true">{arrow}</span>
      <small>{label}</small>
    </button>
  );

  return (
    <div className="g4-market-controls">
      <p>حرّكوا سليم</p>
      <div className="g4-market-dpad" role="group" aria-label="أزرار الحركة باللمس">
        {button("up", "شمال", "↑", 1, 2)}
        {button("left", "غرب", "←", 2, 1)}
        <span className="g4-market-dpad-center" aria-hidden="true">🧭</span>
        {button("right", "شرق", "→", 2, 3)}
        {button("down", "جنوب", "↓", 3, 2)}
      </div>
      <span>أو استخدموا الأسهم / WASD</span>
    </div>
  );
}

export default function GradeFourJerusalemArcade({ lesson }) {
  const canvasRef = useRef(null);
  const playerRef = useRef(null);
  const heldDirectionsRef = useRef({ up: false, down: false, left: false, right: false });
  const audioContextRef = useRef(null);
  const mutedRef = useRef(false);
  const [phase, setPhase] = useState("intro");
  const [levelIndex, setLevelIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [talked, setTalked] = useState(false);
  const [nearNpc, setNearNpc] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(levels[0].timeLimit || 0);
  const [muted, setMuted] = useState(false);
  const [feedback, setFeedback] = useState("اقرؤوا مهمة سليم، وابحثوا عن البائع الذي يرشدكم إلى الطريق.");
  const reduceMotion = useReducedMotion();
  const level = levels[levelIndex];

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const playSound = useCallback((kind) => {
    if (mutedRef.current || typeof window.AudioContext !== "function") return;
    if (!audioContextRef.current) audioContextRef.current = new window.AudioContext();
    const audio = audioContextRef.current;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const duration = kind === "hit" ? 0.2 : 0.12;
    oscillator.type = kind === "hit" ? "triangle" : "square";
    oscillator.frequency.setValueAtTime(AUDIO_FREQUENCIES[kind] || 440, audio.currentTime);
    gain.gain.setValueAtTime(0.06, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }, []);

  const interactWithVendor = useCallback(() => {
    const game = playerRef.current;
    if (phase !== "playing" || !game || !game.nearNpc || game.talked) return;
    game.talked = true;
    setTalked(true);
    setFeedback(level.clue);
    playSound("talk");
  }, [level, phase, playSound]);

  function resetStage(index) {
    const selectedLevel = levels[index];
    const start = getTileCenter(findCell(selectedLevel.map, "S"));
    playerRef.current = {
      ...start,
      checkpoint: start,
      lives: 3,
      talked: false,
      nearNpc: false,
      remainingTime: selectedLevel.timeLimit || 0,
      displayedTime: selectedLevel.timeLimit || 0,
      invulnerable: 0,
      time: 0,
      goalHintShown: false,
      finished: false,
    };
    heldDirectionsRef.current = { up: false, down: false, left: false, right: false };
    setLevelIndex(index);
    setLives(3);
    setTalked(false);
    setNearNpc(false);
    setSecondsLeft(selectedLevel.timeLimit || 0);
    setFeedback(selectedLevel.instructions);
    setPhase("playing");
  }

  function startGame() {
    playSound("start");
    resetStage(0);
  }

  const finishLevel = useCallback(() => {
    const game = playerRef.current;
    if (!game || game.finished) return;
    game.finished = true;
    playSound("arrive");
    setFeedback(`وصلتم إلى ${level.goal}! أحسنتم سؤال أهل السوق واتباع الاتجاهات.`);
    setPhase(levelIndex === levels.length - 1 ? "won" : "levelComplete");
  }, [level, levelIndex, playSound]);

  useEffect(() => {
    if (phase !== "playing") return undefined;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const game = playerRef.current;
    if (!context || !game) return undefined;
    let animationFrame = 0;
    let previousTime = 0;

    function animate(timestamp) {
      const delta = previousTime === 0 ? 0 : Math.min((timestamp - previousTime) / 1000, 0.04);
      previousTime = timestamp;
      game.time += delta;
      game.invulnerable = Math.max(0, game.invulnerable - delta);

      const held = heldDirectionsRef.current;
      let moveX = Number(held.right) - Number(held.left);
      let moveY = Number(held.down) - Number(held.up);
      const magnitude = Math.hypot(moveX, moveY) || 1;
      moveX /= magnitude;
      moveY /= magnitude;

      const nextX = game.x + moveX * PLAYER_SPEED * delta;
      const nextY = game.y + moveY * PLAYER_SPEED * delta;
      if (!isBlocked(level.map, nextX, game.y)) game.x = nextX;
      if (!isBlocked(level.map, game.x, nextY)) game.y = nextY;

      const vendor = getTileCenter(level.npc);
      const closeToVendor = Math.hypot(game.x - vendor.x, game.y - vendor.y) < TILE_SIZE * 0.9;
      if (game.nearNpc !== closeToVendor) {
        game.nearNpc = closeToVendor;
        setNearNpc(closeToVendor);
        if (closeToVendor && !game.talked) {
          setFeedback(`اقتربتم من ${level.npc.name}. اضغطوا E أو زر «اسأل البائع».`);
        }
      }

      if (level.timeLimit && game.talked && game.remainingTime > 0) {
        game.remainingTime = Math.max(0, game.remainingTime - delta);
        const displayedTime = Math.ceil(game.remainingTime);
        if (displayedTime !== game.displayedTime) {
          game.displayedTime = displayedTime;
          setSecondsLeft(displayedTime);
        }
        if (game.remainingTime === 0) {
          game.finished = true;
          setFeedback("انتهى الوقت! اسألوا البائع مرة أخرى واتبعوا دليله بسرعة.");
          setPhase("failed");
        }
      }

      const cartRange = (level.cart.to - level.cart.from) * TILE_SIZE / 2;
      const cartMiddle = (level.cart.to + level.cart.from + 1) * TILE_SIZE / 2;
      const cartX = cartMiddle + Math.sin(game.time * level.cart.pace) * cartRange;
      const cartY = (level.cart.y + 0.5) * TILE_SIZE;
      if (!game.finished && game.invulnerable <= 0 && Math.hypot(game.x - cartX, game.y - cartY) < 24) {
        game.lives -= 1;
        game.invulnerable = 1.25;
        game.x = game.checkpoint.x;
        game.y = game.checkpoint.y;
        setLives(game.lives);
        playSound("hit");
        if (game.lives <= 0) {
          game.finished = true;
          setFeedback("أوقفتكم العربة ثلاث مرات. خذوا نفساً وأعيدوا المحاولة من بداية الممر.");
          setPhase("failed");
        } else {
          setFeedback(`انتبهوا لعربة السوق! بقيت لكم ${game.lives} محاولات.`);
        }
      }

      if (game.finished) {
        drawMarket(context, level, game, reduceMotion);
        return;
      }

      const target = getTileCenter(findCell(level.map, "G"));
      const nearGoal = Math.hypot(game.x - target.x, game.y - target.y) < TILE_SIZE * 0.36;
      if (nearGoal && game.talked) {
        finishLevel();
      } else if (nearGoal && !game.talked && !game.goalHintShown) {
        game.goalHintShown = true;
        setFeedback(`قبل الوصول إلى ${level.goal}، ابحثوا عن ${level.npc.name} واسألوه عن الاتجاهات.`);
      } else if (!nearGoal) {
        game.goalHintShown = false;
      }

      drawMarket(context, level, game, reduceMotion);
      if (!game.finished) animationFrame = window.requestAnimationFrame(animate);
    }

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [finishLevel, level, phase, playSound, reduceMotion]);

  useEffect(() => {
    if (phase !== "playing") return undefined;
    function onKeyDown(event) {
      const direction = directionKeys[event.key];
      if (!direction) return;
      event.preventDefault();
      if (direction === "interact") {
        interactWithVendor();
        return;
      }
      heldDirectionsRef.current[direction] = true;
    }
    function onKeyUp(event) {
      const direction = directionKeys[event.key];
      if (direction) heldDirectionsRef.current[direction] = false;
    }
    function clearHeldDirections() {
      heldDirectionsRef.current = { up: false, down: false, left: false, right: false };
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearHeldDirections);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearHeldDirections);
      clearHeldDirections();
    };
  }, [interactWithVendor, phase]);

  useEffect(() => () => {
    if (audioContextRef.current) void audioContextRef.current.close();
  }, []);

  function setDirection(event, direction) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    heldDirectionsRef.current[direction] = true;
  }

  function clearDirection(event, direction) {
    if (event) event.preventDefault();
    heldDirectionsRef.current[direction] = false;
  }

  function goToNextLevel() {
    playSound("start");
    resetStage(levelIndex + 1);
  }

  function toggleMuted() {
    setMuted((value) => !value);
  }

  const stageIsLive = phase === "playing" || phase === "paused" || phase === "levelComplete" || phase === "failed";

  return (
    <section className="g4-market-arcade" dir="rtl" aria-labelledby="g4-market-arcade-title">
      <header className="g4-market-header">
        <div>
          <p>اللغة العربية · لعبة أركيد</p>
          <h2 id="g4-market-arcade-title">سوق القدس المفتوح</h2>
          <span>{lesson.title}</span>
        </div>
        <span className="g4-market-header-icon" aria-hidden="true">🧭</span>
      </header>

      {phase === "intro" && (
        <motion.div
          className="g4-market-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="g4-market-preview">
            <img src={marketIllustration} alt="عائلة تسير بين دكاكين سوق القدس القديم" />
            <span aria-hidden="true">🧒</span>
          </div>
          <p className="g4-market-eyebrow">مهمة سليم تبدأ من هنا</p>
          <h3>اسألوا أهل السوق، واكتشفوا الطريق!</h3>
          <p>تجوّلوا بين دكاكين القدس، تحدثوا مع البائعين، واتبعوا إشاراتهم للوصول إلى وجهتكم. في العودة الأخيرة، أسرعوا قبل انتهاء 55 ثانية!</p>
          <button type="button" className="g4-market-button" onClick={startGame}>ابدأ المغامرة <span aria-hidden="true">←</span></button>
        </motion.div>
      )}

      {stageIsLive && (
        <div className="g4-market-play">
          <div className="g4-market-hud">
            <div className="g4-market-mission">
              <span className="g4-market-stage">الممر {levelIndex + 1} / {levels.length}</span>
              <strong>الوجهة: {level.goal}</strong>
              <span>ابحثوا عن {level.npc.name} لتعرفوا الاتجاهات.</span>
            </div>
            <div className="g4-market-status">
              <span className="g4-market-lives" aria-label={`المحاولات المتبقية ${lives}`}>
                {"❤️".repeat(lives)}{"🖤".repeat(Math.max(0, 3 - lives))}
              </span>
              <span className={talked ? "g4-market-token is-ready" : "g4-market-token"}>
                {level.npc.icon} {talked ? "تم السؤال" : "اسأل البائع"}
              </span>
              {level.timeLimit && (
                <span className={`g4-market-timer${secondsLeft <= 10 ? " is-urgent" : ""}`} aria-label={`الوقت المتبقي ${secondsLeft} ثانية`}>
                  ⏱ {secondsLeft}
                </span>
              )}
              <button
                type="button"
                className="g4-market-icon-button"
                onClick={toggleMuted}
                aria-pressed={!muted}
                aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              >
                {muted ? "🔇" : "🔊"}
              </button>
              {phase === "playing" ? (
                <button
                  type="button"
                  className="g4-market-icon-button"
                  onClick={() => setPhase("paused")}
                  aria-label="إيقاف مؤقت"
                >
                  ⏸
                </button>
              ) : phase === "paused" ? (
                <button
                  type="button"
                  className="g4-market-icon-button"
                  onClick={() => setPhase("playing")}
                  aria-label="متابعة اللعب"
                >
                  ▶
                </button>
              ) : null}
            </div>
          </div>

          <div className="g4-market-game-layout">
            <div className="g4-market-canvas-wrap">
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                aria-label={`سوق القدس: الوجهة ${level.goal}. تحركوا بالأسهم أو بأزرار اللمس.`}
                aria-describedby="g4-market-game-instructions g4-market-feedback"
              />
              {phase !== "playing" && (
                <div className="g4-market-overlay">
                  {phase === "paused" && (
                    <>
                      <span aria-hidden="true">⏸️</span>
                      <h3>استراحة قصيرة</h3>
                      <button type="button" className="g4-market-button" onClick={() => setPhase("playing")}>تابعوا اللعب</button>
                    </>
                  )}
                  {phase === "levelComplete" && (
                    <>
                      <span aria-hidden="true">⭐</span>
                      <h3>وصلتم إلى {level.goal}!</h3>
                      <p>سألتم أهل السوق واتبعتم الاتجاهات بذكاء.</p>
                      <button type="button" className="g4-market-button" onClick={goToNextLevel}>الممر التالي <span aria-hidden="true">←</span></button>
                    </>
                  )}
                  {phase === "failed" && (
                    <>
                      <span aria-hidden="true">{secondsLeft === 0 ? "⏱️" : "🛒"}</span>
                      <h3>لنجرّب مرة أخرى</h3>
                      <p>{secondsLeft === 0 ? "انتهى الوقت قبل الوصول إلى البوابة." : "راقبوا حركة العربة، ثم حاولوا من جديد."}</p>
                      <button type="button" className="g4-market-button" onClick={() => resetStage(levelIndex)}>أعيدوا المحاولة</button>
                    </>
                  )}
                </div>
              )}
            </div>
            <MarketControls
              onPress={setDirection}
              onRelease={clearDirection}
              disabled={phase !== "playing"}
            />
            <button
              type="button"
              className="g4-market-talk-button"
              onClick={interactWithVendor}
              disabled={phase !== "playing" || !nearNpc || talked}
              aria-keyshortcuts="E"
            >
              💬 اسأل البائع <kbd>E</kbd>
            </button>
          </div>

          <p id="g4-market-game-instructions" className="g4-market-instructions">
            استعملوا الأسهم أو WASD، أو اضغطوا باستمرار على أزرار الاتجاهات. اقتربوا من البائع حتى يظهر زر السؤال.
          </p>
          {talked && (
            <div className="g4-market-dialogue" role="region" aria-label={`حديث ${level.npc.name}`}>
              <span aria-hidden="true">{level.npc.icon}</span>
              <div><strong>{level.npc.name} يقول:</strong><p>{level.clue}</p></div>
            </div>
          )}
          <p id="g4-market-feedback" className="g4-market-feedback" role="status" aria-live="polite">
            {feedback}
          </p>
        </div>
      )}

      {phase === "won" && (
        <motion.div
          className="g4-market-win"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <SuccessEffects showStar showConfetti />
          <span aria-hidden="true">🏆🏮</span>
          <p className="g4-market-eyebrow">يا لها من جولة رائعة!</p>
          <h3>وصل سليم إلى وجهته</h3>
          <p>استخدمتم الاتجاهات، وحاورتم أهل السوق، واجتزتم ممرات القدس الثلاثة.</p>
          <button type="button" className="g4-market-button" onClick={startGame}>العبوا من جديد <span aria-hidden="true">↻</span></button>
        </motion.div>
      )}
    </section>
  );
}

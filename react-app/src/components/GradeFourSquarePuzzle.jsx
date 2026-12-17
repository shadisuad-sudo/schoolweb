import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SuccessEffects from "./SuccessEffects.jsx";
import "./GradeFourSquarePuzzle.css";

const puzzleRounds = [
  { sideLength: "٤", distractorLength: "٥", color: "amber" },
  { sideLength: "٦", distractorLength: "٥", color: "teal" },
  { sideLength: "٣", distractorLength: "٤", color: "violet" },
];

const slots = [
  { id: "nw", type: "corner", label: "الزاوية العلوية اليسرى" },
  { id: "top", type: "side", label: "الضلع العلوي" },
  { id: "ne", type: "corner", label: "الزاوية العلوية اليمنى" },
  { id: "left", type: "side", label: "الضلع الأيسر" },
  { id: "right", type: "side", label: "الضلع الأيمن" },
  { id: "sw", type: "corner", label: "الزاوية السفلية اليسرى" },
  { id: "bottom", type: "side", label: "الضلع السفلي" },
  { id: "se", type: "corner", label: "الزاوية السفلية اليمنى" },
];

function getPieces(round) {
  return [
    { id: "corner-0", type: "corner", value: "قائمة" },
    { id: "side-0", type: "side", value: round.sideLength },
    { id: "side-decoy", type: "side", value: round.distractorLength },
    { id: "corner-1", type: "corner", value: "حادة" },
    { id: "side-1", type: "side", value: round.sideLength },
    { id: "corner-2", type: "corner", value: "قائمة" },
    { id: "side-2", type: "side", value: round.sideLength },
    { id: "corner-3", type: "corner", value: "قائمة" },
    { id: "side-3", type: "side", value: round.sideLength },
    { id: "corner-4", type: "corner", value: "قائمة" },
  ];
}

function pieceLabel(piece) {
  return piece.type === "side" ? `ضلع ${piece.value} سم` : `زاوية ${piece.value}`;
}

export default function GradeFourSquarePuzzle({ lesson }) {
  const [phase, setPhase] = useState("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const [placedPieces, setPlacedPieces] = useState({});
  const [feedback, setFeedback] = useState("ركّبوا الأضلاع المتساوية والزوايا القائمة لتكوين مربع.");
  const reduceMotion = useReducedMotion();
  const round = puzzleRounds[roundIndex];
  const pieces = getPieces(round);
  const selectedPiece = pieces.find((piece) => piece.id === selectedPieceId);
  const usedPieceIds = Object.values(placedPieces);

  function start() {
    setRoundIndex(0);
    setSelectedPieceId(null);
    setPlacedPieces({});
    setFeedback("ابدؤوا بتمييز الأضلاع المتساوية والزوايا القائمة.");
    setPhase("playing");
  }

  function placePiece(slot) {
    if (!selectedPiece) {
      setFeedback("اختاروا قطعة من الصينية أولاً، ثم ضعوها في مكانها.");
      return;
    }
    if (selectedPiece.type !== slot.type) {
      setFeedback(slot.type === "side" ? "هذا المكان يحتاج ضلعاً، وليس زاوية." : "هذا المكان يحتاج زاوية، وليس ضلعاً.");
      return;
    }
    const isSquareSide = selectedPiece.type === "side" && selectedPiece.value === round.sideLength;
    const isRightAngle = selectedPiece.type === "corner" && selectedPiece.value === "قائمة";
    if (!isSquareSide && !isRightAngle) {
      setFeedback(selectedPiece.type === "side"
        ? "أضلاع المربع الأربعة متساوية؛ جرّبوا قطعة بالطول المطلوب."
        : "زوايا المربع الأربع قائمة؛ القطعة الحادة لا تناسبه.");
      return;
    }

    const nextPlaced = { ...placedPieces, [slot.id]: selectedPiece.id };
    setPlacedPieces(nextPlaced);
    setSelectedPieceId(null);

    if (Object.keys(nextPlaced).length === slots.length) {
      setFeedback(`اكتمل المربع! أضلاعه الأربعة متساوية، وكل زواياه قائمة.`);
      if (roundIndex === puzzleRounds.length - 1) setPhase("won");
    } else {
      setFeedback("قطعة صحيحة! واصلوا بناء حدود المربع.");
    }
  }

  function nextRound() {
    setRoundIndex((index) => index + 1);
    setSelectedPieceId(null);
    setPlacedPieces({});
    setFeedback("لغز جديد بقطع مختلفة؛ ابحثوا عن الأضلاع المتساوية والزوايا القائمة.");
  }

  return (
    <section className={`g4-square-puzzle g4-square-puzzle-${round.color}`} aria-labelledby="g4-square-puzzle-title">
      <header className="g4-square-puzzle-header">
        <div>
          <p>الهندسة · لغز أركيد</p>
          <h2 id="g4-square-puzzle-title">فسيفساء المربع</h2>
          <span>ابنوا مربعاً من الأضلاع المتساوية والزوايا القائمة.</span>
        </div>
        <span aria-hidden="true" className="g4-square-puzzle-icon">🟦</span>
      </header>

      {phase === "intro" && (
        <motion.div
          className="g4-square-puzzle-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span aria-hidden="true">🧩</span>
          <div>
            <p>مهمة هندسية</p>
            <h3>{lesson.title}</h3>
            <p>اختاروا القطع المناسبة وأكملوا ثلاثة مربعات بأطوال مختلفة.</p>
            <button type="button" className="g4-square-puzzle-button" onClick={start}>ابدؤوا تركيب القطع <span aria-hidden="true">←</span></button>
          </div>
        </motion.div>
      )}

      {phase === "playing" && (
        <div className="g4-square-puzzle-board">
          <div className="g4-square-puzzle-progress">
            <span>المربع {roundIndex + 1} من {puzzleRounds.length} · طول الضلع المطلوب {round.sideLength} سم</span>
            <div role="progressbar" aria-label="تقدم اللغز" aria-valuemin={0} aria-valuemax={puzzleRounds.length} aria-valuenow={roundIndex + 1}>
              <span style={{ width: `${((roundIndex + 1) / puzzleRounds.length) * 100}%` }} />
            </div>
          </div>
          <p className="g4-square-puzzle-question">اختاروا قطعة ثم مكانها. تذكّروا: للمربع أربعة أضلاع متساوية وأربع زوايا قائمة.</p>
          <motion.div
            className="g4-square-puzzle-shape"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            role="group"
            aria-label="لوحة بناء المربع"
          >
            {slots.map((slot) => {
              const piece = pieces.find((item) => item.id === placedPieces[slot.id]);
              return (
                <button
                  type="button"
                  className={`g4-square-puzzle-slot ${slot.type}${piece ? " is-filled" : ""}`}
                  data-position={slot.id}
                  key={slot.id}
                  onClick={() => placePiece(slot)}
                  disabled={Boolean(piece)}
                  aria-label={`${slot.label}: ${piece ? pieceLabel(piece) : "مكان فارغ"}`}
                >
                  {piece ? (
                    <strong>{slot.type === "side" ? `${piece.value} سم` : "∟"}</strong>
                  ) : (
                    <>
                      <small>{slot.type === "side" ? "ضلع" : "زاوية"}</small>
                      <strong aria-hidden="true">＋</strong>
                    </>
                  )}
                </button>
              );
            })}
            <div className="g4-square-puzzle-center">
              <span aria-hidden="true">◻</span>
              <strong>مربع</strong>
              <small>ضلع {round.sideLength} سم</small>
            </div>
          </motion.div>

          <div className="g4-square-puzzle-tray" role="group" aria-label="قطع الأشكال">
            {pieces.map((piece) => (
              <button
                type="button"
                className={`g4-square-puzzle-piece ${piece.type}${selectedPieceId === piece.id ? " is-selected" : ""}`}
                key={piece.id}
                onClick={() => {
                  setSelectedPieceId(piece.id);
                  setFeedback(`اختيرت قطعة ${pieceLabel(piece)}.`);
                }}
                disabled={usedPieceIds.includes(piece.id)}
                aria-pressed={selectedPieceId === piece.id}
              >
                <span aria-hidden="true">{piece.type === "side" ? "━" : piece.value === "قائمة" ? "∟" : "∠"}</span>
                <strong>{pieceLabel(piece)}</strong>
              </button>
            ))}
          </div>
          {Object.keys(placedPieces).length === slots.length && roundIndex < puzzleRounds.length - 1 && (
            <button type="button" className="g4-square-puzzle-button" onClick={nextRound}>انتقلوا إلى المربع التالي ←</button>
          )}
          <p className="g4-square-puzzle-feedback" role="status" aria-live="polite">{feedback}</p>
        </div>
      )}

      {phase === "won" && (
        <motion.div
          className="g4-square-puzzle-won"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true">🏆</span>
          <p>أُنجز اللغز</p>
          <h3>خبير هندسة!</h3>
          <p>{feedback}</p>
          <button type="button" className="g4-square-puzzle-button" onClick={start}>أعيدوا اللعب <span aria-hidden="true">↻</span></button>
          <SuccessEffects showStar showConfetti />
        </motion.div>
      )}
    </section>
  );
}

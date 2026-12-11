import { useState } from "react";

const defaultStations = [
  {
    question: "كم إصبعًا في اليد الواحدة؟",
    options: ["4", "5", "6"],
    correct: "5",
  },
  {
    question: "أي مجموعة تمثل خمسة أشياء؟",
    options: ["٤ نجوم", "٥ نجوم", "٦ نجوم"],
    correct: "٥ نجوم",
  },
  {
    question: "اختر الرقم الذي يمثل خمسة.",
    options: ["٣", "٥", "٧"],
    correct: "٥",
  },
];

const stationPoints = [
  [42, 127],
  [142, 58],
  [246, 119],
  [326, 46],
];

export default function AdventureGame({ lesson }) {
  const game = lesson.game || {};
  const stations = game.stations?.length ? game.stations : defaultStations;
  const [activeStation, setActiveStation] = useState(0);
  const [unlockedThrough, setUnlockedThrough] = useState(0);
  const [solvedStations, setSolvedStations] = useState([]);
  const [message, setMessage] = useState("ابدأ من المحطة الأولى وافتح طريقك بالإجابة الصحيحة.");
  const currentStation = stations[activeStation];
  const complete = solvedStations.length === stations.length;
  const routePath = stations.length > 3
    ? "M42 127 C65 72 106 39 142 58 S203 149 246 119 S299 35 326 46"
    : "M42 127 C65 72 106 39 142 58 S203 149 246 119";

  function chooseStation(index) {
    if (index <= unlockedThrough) setActiveStation(index);
  }

  function answerStation(answer) {
    const correct = String(answer) === String(currentStation.correct);
    if (!correct) {
      setMessage("ليست الإجابة الصحيحة بعد. حاول مرة أخرى!");
      return;
    }

    setSolvedStations((current) => (
      current.includes(activeStation) ? current : [...current, activeStation]
    ));
    setUnlockedThrough((current) => Math.max(current, activeStation + 1));
    if (activeStation < stations.length - 1) {
      setMessage("أحسنت! فتحت المحطة التالية.");
      setActiveStation(activeStation + 1);
    } else {
      setMessage("رائع! وصلت إلى نهاية المغامرة.");
    }
  }

  return (
    <section className={`game-card adventure-game${complete ? " has-success" : ""}`}>
      <header className="game-header-row">
        <div className="game-heading">
          <span className="game-sparkle" aria-hidden="true">🧭</span>
          <div>
            <h2>{game.title || "مغامرة العدد خمسة"}</h2>
            <p>{game.prompt || "أجب عن التحديات لفتح محطات الطريق."}</p>
          </div>
        </div>
      </header>

      <div className="adventure-map-wrap">
        <svg
          className="adventure-map"
          viewBox="0 0 360 170"
          role="group"
          aria-label="خريطة محطات المغامرة"
        >
          <path className="adventure-route" d={routePath} />
          {stations.map((station, index) => {
            const [x, y] = stationPoints[index] || [42 + (index * 280) / Math.max(stations.length - 1, 1), 85];
            const isUnlocked = index <= unlockedThrough;
            const isSolved = solvedStations.includes(index);
            const isActive = index === activeStation;

            return (
              <g
                key={`${station.question}-${index}`}
                className={`adventure-node${isUnlocked ? "" : " is-locked"}${isSolved ? " is-solved" : ""}${isActive ? " is-active" : ""}`}
                role="button"
                tabIndex={isUnlocked ? 0 : -1}
                aria-label={`المحطة ${index + 1}${isSolved ? "، مكتملة" : isUnlocked ? "، مفتوحة" : "، مغلقة"}`}
                aria-disabled={!isUnlocked}
                aria-pressed={isActive}
                onClick={() => chooseStation(index)}
                onKeyDown={(event) => {
                  if (isUnlocked && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    chooseStation(index);
                  }
                }}
              >
                <circle cx={x} cy={y} r="22" />
                <text x={x} y={y + 6} textAnchor="middle">{isSolved ? "✓" : isUnlocked ? index + 1 : "🔒"}</text>
              </g>
            );
          })}
        </svg>
        <div className="adventure-map-labels" aria-hidden="true">
          <span>البداية</span>
          <span>{game.finishLabel || "النهاية"}</span>
        </div>
      </div>

      {complete ? (
        <div className="adventure-complete" role="status">
          <span aria-hidden="true">🏆</span>
          <strong>أنهيت المغامرة بنجاح!</strong>
        </div>
      ) : (
        <div className="adventure-challenge">
          <p className="adventure-station-label">المحطة {activeStation + 1} من {stations.length}</p>
          <h3>{currentStation.question}</h3>
          <div className="adventure-options">
            {currentStation.options.map((option) => (
              <button
                key={option}
                type="button"
                className="adventure-option"
                onClick={() => answerStation(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className={`game-feedback${complete ? " is-success" : ""}`} role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}

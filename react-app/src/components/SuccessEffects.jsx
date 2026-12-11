import { motion } from "framer-motion";

const confettiColors = ["#f3c64e", "#8dbb65", "#7bc6dc", "#ed9876", "#b39ada"];

export default function SuccessEffects({ showStar = false, showConfetti = false }) {
  if (!showStar && !showConfetti) return null;

  return (
    <div className="success-effects" aria-hidden="true">
      {showStar && (
        <motion.span
          className="success-star"
          initial={{ opacity: 0, scale: 0.25, rotate: -30 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.25, 1.15, 1, 0.8], rotate: [-30, 12, 0, 8] }}
          transition={{ duration: 0.95, ease: "easeOut" }}
        >
          ⭐
        </motion.span>
      )}
      {showConfetti && (
        <div className="confetti-cloud">
          {Array.from({ length: 14 }, (_, index) => {
            const angle = (index / 14) * Math.PI * 2;
            const distance = 48 + (index % 4) * 13;
            return (
              <motion.i
                key={index}
                className="confetti-piece"
                style={{ backgroundColor: confettiColors[index % confettiColors.length] }}
                initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.4 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: Math.cos(angle) * distance,
                  y: Math.sin(angle) * distance,
                  rotate: index % 2 ? 150 : -150,
                  scale: [0.4, 1, 0.7],
                }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

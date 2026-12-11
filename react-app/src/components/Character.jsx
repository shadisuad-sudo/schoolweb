import { motion } from "framer-motion";

const characters = {
  olive: { label: "زيتونة", kind: "olive" },
  زيتونة: { label: "زيتونة", kind: "olive" },
  bee: { label: "نوارة النحلة", kind: "bee" },
  "نوارة النحلة": { label: "نوارة النحلة", kind: "bee" },
  turtle: { label: "صبرة السلحفاة", kind: "turtle" },
  "صبرة السلحفاة": { label: "صبرة السلحفاة", kind: "turtle" },
  bird: { label: "زقزوق العصفور", kind: "bird" },
  "زقزوق العصفور": { label: "زقزوق العصفور", kind: "bird" },
  grandpa: { label: "أبو الزيتون", kind: "grandpa" },
  "أبو الزيتون": { label: "أبو الزيتون", kind: "grandpa" },
};

function Face({ x, y, scale = 1, mood }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="-7" cy="-3" r="2.4" fill="#263544" />
      <circle cx="7" cy="-3" r="2.4" fill="#263544" />
      {mood === "thinking" && <path d="M-11-9q4-3 8 0" fill="none" stroke="#67452b" strokeWidth="2" strokeLinecap="round" />}
      {mood === "happy"
        ? <path d="M-7 7q7 8 14 0" fill="none" stroke="#75412f" strokeWidth="2.5" strokeLinecap="round" />
        : mood === "thinking"
          ? <ellipse cx="0" cy="8" rx="2.5" ry="3.5" fill="#75412f" />
          : <path d="M-5 8q5 3 10 0" fill="none" stroke="#75412f" strokeWidth="2.2" strokeLinecap="round" />}
    </g>
  );
}

function CharacterArtwork({ kind, mood }) {
  if (kind === "bee") {
    return (
      <>
        <ellipse cx="39" cy="49" rx="13" ry="19" fill="#c8eff4" stroke="#8dcbd5" strokeWidth="2" transform="rotate(-25 39 49)" />
        <ellipse cx="78" cy="47" rx="13" ry="19" fill="#d9f3f5" stroke="#8dcbd5" strokeWidth="2" transform="rotate(25 78 47)" />
        <path d="M48 30 43 20m28 10 5-10" fill="none" stroke="#43321f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="43" cy="19" r="3" fill="#43321f" />
        <circle cx="77" cy="19" r="3" fill="#43321f" />
        <ellipse cx="60" cy="69" rx="24" ry="31" fill="#f7c844" stroke="#9e7020" strokeWidth="3" />
        <path d="M39 59q21 12 42 0M38 75q22 12 44 0" fill="none" stroke="#3b3024" strokeWidth="7" />
        <circle cx="60" cy="39" r="18" fill="#f9d35b" stroke="#9e7020" strokeWidth="2.5" />
        <Face x={60} y={39} scale={0.85} mood={mood} />
        <path d="M48 98v8m24-8v8" stroke="#3b3024" strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  if (kind === "turtle") {
    return (
      <>
        <ellipse cx="48" cy="77" rx="34" ry="24" fill="#648d48" stroke="#3f6735" strokeWidth="3" />
        <path d="M20 74q8-18 27-16t28 16q-10 18-28 18T20 74z" fill="#8dbd62" stroke="#3f6735" strokeWidth="2.5" />
        <path d="M31 65 47 77 40 91m7-14 17-13m-17 13 17 13" fill="none" stroke="#5d8a43" strokeWidth="2" />
        <ellipse cx="30" cy="98" rx="11" ry="7" fill="#79a958" />
        <ellipse cx="66" cy="98" rx="11" ry="7" fill="#79a958" />
        <path d="M12 77 4 82l8 3" fill="#79a958" stroke="#3f6735" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="84" cy="57" rx="22" ry="20" fill="#83b75a" stroke="#3f6735" strokeWidth="2.5" />
        <Face x={84} y={57} scale={0.85} mood={mood} />
      </>
    );
  }

  if (kind === "bird") {
    return (
      <>
        <ellipse cx="54" cy="73" rx="34" ry="25" fill="#65b7dc" stroke="#367ea0" strokeWidth="3" />
        <path d="M36 72q17-23 39-5-4 22-27 21" fill="#8bd0e7" stroke="#367ea0" strokeWidth="2.5" />
        <circle cx="75" cy="47" r="21" fill="#78c5e1" stroke="#367ea0" strokeWidth="3" />
        <path d="m93 47 21 7-20 8z" fill="#f2ad3b" stroke="#bd7828" strokeWidth="2" strokeLinejoin="round" />
        <Face x={75} y={47} scale={0.75} mood={mood} />
        <path d="m45 97-4 9m25-9 4 9" stroke="#bd7828" strokeWidth="3" strokeLinecap="round" />
        <path d="m19 68-11-8 3 16" fill="#65b7dc" stroke="#367ea0" strokeWidth="2" strokeLinejoin="round" />
      </>
    );
  }

  if (kind === "grandpa") {
    return (
      <>
        <path d="M29 112q2-36 29-39 28 3 31 39z" fill="#66834c" stroke="#405b37" strokeWidth="3" />
        <circle cx="59" cy="42" r="24" fill="#efc49a" stroke="#ae805c" strokeWidth="2.5" />
        <path d="M37 39q2-24 23-25 20 1 23 25l-9-8-7 5-9-6-12 8z" fill="#f2f0e5" stroke="#c1bba8" strokeWidth="2" />
        <path d="M39 51q2 28 20 29 20-2 22-29-8 9-21 7-12 2-21-7z" fill="#fffdf3" stroke="#d4d0c4" strokeWidth="2" />
        <Face x={59} y={44} scale={0.85} mood={mood} />
        <path d="M101 52v51q0 7 7 7t7-7" fill="none" stroke="#8a6544" strokeWidth="5" strokeLinecap="round" />
        <path d="M60 81v7" stroke="#ae805c" strokeWidth="2" />
      </>
    );
  }

  return (
    <>
      <ellipse cx="59" cy="70" rx="25" ry="35" fill="#6fa243" stroke="#477431" strokeWidth="3" transform="rotate(-14 59 70)" />
      <path d="M52 39Q32 17 24 31q2 17 28 18M67 37Q83 14 97 23q-3 20-26 25" fill="#8fbd59" stroke="#5c8a38" strokeWidth="3" strokeLinejoin="round" />
      <path d="M60 44v-15" fill="none" stroke="#5c8a38" strokeWidth="3" strokeLinecap="round" />
      <Face x={60} y={65} scale={0.9} mood={mood} />
    </>
  );
}

export default function Character({ name = "olive", mood = "normal", compact = false }) {
  const character = characters[name] || characters.olive;
  const moodAliases = { عادي: "normal", فرحان: "happy", تفكر: "thinking" };
  const expression = moodAliases[mood] || mood;

  return (
    <motion.div
      className={`character-widget${compact ? " is-compact" : ""} mood-${expression}`}
      initial={{ opacity: 0, scale: 0.72, y: 10 }}
      animate={{ opacity: 1, scale: expression === "happy" ? 1.04 : 1, y: 0, rotate: expression === "thinking" ? -3 : 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 19 }}
      role="img"
      aria-label={`${character.label}${expression === "happy" ? " سعيدة" : expression === "thinking" ? " تفكر" : ""}`}
    >
      <svg className="character-art" viewBox="0 0 120 120" aria-hidden="true">
        <CharacterArtwork kind={character.kind} mood={expression} />
      </svg>
      {!compact && <span className="character-label">{character.label}</span>}
      {expression === "thinking" && (
        <motion.span
          className="character-bubble"
          initial={{ opacity: 0, scale: 0.7, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          جرب مرة أخرى!
        </motion.span>
      )}
    </motion.div>
  );
}

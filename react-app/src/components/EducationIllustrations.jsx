function GradeOneIllustration() {
  return (
    <svg viewBox="0 0 140 94" className="grade-art" aria-hidden="true">
      <path d="M37 78q4-22 26-22t27 22" fill="#6ba6d8" stroke="#3677a8" strokeWidth="3" />
      <circle cx="64" cy="37" r="20" fill="#ffd5aa" stroke="#a56d4a" strokeWidth="2.5" />
      <path d="M44 37q-1-23 20-24 19 1 21 21l-9-8-10 5-9-5-11 12z" fill="#4a372d" />
      <circle cx="57" cy="38" r="2" fill="#243342" />
      <circle cx="71" cy="38" r="2" fill="#243342" />
      <path d="M58 48q6 5 12 0" fill="none" stroke="#9c554a" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 64 58 54l3 25-35 9zm37-10 36 11-2 23-34-9z" fill="#fffdf4" stroke="#d19a4f" strokeWidth="3" strokeLinejoin="round" />
      <path d="m60 57 1 21" stroke="#d19a4f" strokeWidth="2" />
      <path d="m34 69 16-5m-14 12 15-5m18-1 16 5m-16 2 15 5" stroke="#76a5d0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function GradeTwoIllustration() {
  return (
    <svg viewBox="0 0 140 94" className="grade-art" aria-hidden="true">
      <path d="M41 80q2-22 24-25 24 2 29 25" fill="#79aa62" stroke="#4d793e" strokeWidth="3" />
      <circle cx="66" cy="35" r="19" fill="#ffd6ad" stroke="#a56d4a" strokeWidth="2.5" />
      <path d="M47 35q0-22 20-22 16 1 19 18l-12-7-8 7-10-4z" fill="#49382f" />
      <circle cx="60" cy="36" r="2" fill="#243342" />
      <circle cx="73" cy="36" r="2" fill="#243342" />
      <path d="M60 45q6 4 11 0" fill="none" stroke="#9c554a" strokeWidth="2" strokeLinecap="round" />
      <path d="M25 67h91v8H25z" fill="#b47c4c" />
      <path d="m36 75 4 13m67-13-4 13" stroke="#8a5c3a" strokeWidth="4" strokeLinecap="round" />
      <path d="M51 58q15 9 28 1" fill="none" stroke="#ffd6ad" strokeWidth="8" strokeLinecap="round" />
      <path d="M69 62 91 42" stroke="#e1a044" strokeWidth="5" strokeLinecap="round" />
      <path d="m88 45 4-10 5 5z" fill="#df755f" />
      <path d="M48 72h28" stroke="#fffdf4" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function GradeThreeIllustration() {
  return (
    <svg viewBox="0 0 140 94" className="grade-art" aria-hidden="true">
      <circle cx="55" cy="37" r="18" fill="#ffd5a9" stroke="#a56d4a" strokeWidth="2.5" />
      <path d="M37 36q1-21 20-22 17 1 18 17l-12-4-10 5-10-2z" fill="#49382f" />
      <circle cx="50" cy="37" r="2" fill="#243342" />
      <circle cx="62" cy="37" r="2" fill="#243342" />
      <path d="M51 46q5 4 10 0" fill="none" stroke="#9c554a" strokeWidth="2" strokeLinecap="round" />
      <path d="M39 78q4-22 22-23 19 1 24 23" fill="#ee9c58" stroke="#b86936" strokeWidth="3" />
      <path d="m78 59 20 17" stroke="#ffd5a9" strokeWidth="8" strokeLinecap="round" />
      <path d="M92 67q18-20 32-1-1 23-21 18-14-4-11-17z" fill="#fff7df" stroke="#8b7557" strokeWidth="2.5" />
      <circle cx="101" cy="72" r="3" fill="#e86c55" />
      <circle cx="113" cy="72" r="3" fill="#f2bf4d" />
      <circle cx="107" cy="81" r="3" fill="#73a8d1" />
      <path d="m96 29 19 19m-4-23 6 6-7 1-1 7-6-6z" fill="#e67f48" stroke="#b75d35" strokeWidth="2" strokeLinejoin="round" />
      <path d="m91 26 3-7m8 6 6-5" stroke="#efb548" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function GradeFourIllustration() {
  return (
    <svg viewBox="0 0 140 94" className="grade-art" aria-hidden="true">
      <path d="M31 80q3-24 25-27 21 3 25 27" fill="#8870bb" stroke="#5d4a8f" strokeWidth="3" />
      <circle cx="56" cy="35" r="19" fill="#ffd5aa" stroke="#a56d4a" strokeWidth="2.5" />
      <path d="M37 35q1-22 21-22 17 0 19 20l-9-8-10 5-9-5-10 12z" fill="#46332e" />
      <circle cx="50" cy="36" r="2" fill="#243342" />
      <circle cx="63" cy="36" r="2" fill="#243342" />
      <path d="M50 45q6 5 12 0" fill="none" stroke="#9c554a" strokeWidth="2" strokeLinecap="round" />
      <path d="m77 59 20-22 11 10-20 23z" fill="#d9e9f2" stroke="#517b9c" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="110" cy="42" r="10" fill="#f6ca5d" stroke="#af7b23" strokeWidth="3" />
      <path d="M110 27v-6m0 43v-6m15-16h6m-43 0h6m27-11 5-5m-31 31-5 5m31 0-5-5m-21-21-5-5" stroke="#d39a34" strokeWidth="3" strokeLinecap="round" />
      <path d="m84 72-7 12m13-11 4 13" stroke="#ffd5aa" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function GradeIllustration({ grade }) {
  const illustrations = {
    1: <GradeOneIllustration />,
    2: <GradeTwoIllustration />,
    3: <GradeThreeIllustration />,
    4: <GradeFourIllustration />,
  };
  return illustrations[grade] || illustrations[1];
}

export function SubjectIcon({ subject }) {
  if (subject === "arabic") {
    return (
      <svg viewBox="0 0 64 64" className="subject-art subject-art-arabic" aria-hidden="true">
        <path d="M13 14q13-5 21 2 8-7 18-2v34q-11-5-18 2-8-7-21-2z" fill="#fff" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M34 17v31" stroke="currentColor" strokeWidth="2" />
        <text x="24" y="39" textAnchor="middle" fontSize="22" fontWeight="800" fill="currentColor">ع</text>
      </svg>
    );
  }

  if (subject === "science") {
    return (
      <svg viewBox="0 0 64 64" className="subject-art subject-art-science" aria-hidden="true">
        <path d="M32 52V29" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 40C17 40 14 29 15 22c11 0 18 6 17 18zm0-8c1-13 9-19 18-18 0 11-5 19-18 21" fill="#a8d47d" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 53h29l-4 5H22z" fill="#c99562" stroke="#8d623a" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="subject-art subject-art-math" aria-hidden="true">
      <path d="M14 19h36M14 32h36M14 45h36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22" cy="19" r="5" fill="#f6c958" stroke="currentColor" strokeWidth="2" />
      <circle cx="39" cy="32" r="5" fill="#8ec6e2" stroke="currentColor" strokeWidth="2" />
      <circle cx="29" cy="45" r="5" fill="#ee9c78" stroke="currentColor" strokeWidth="2" />
      <path d="M9 12v40m46-40v40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

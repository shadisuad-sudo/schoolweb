import grade1 from "../assets/grade-1-realistic.jpg";
import grade2 from "../assets/grade-2-realistic.jpg";
import grade3 from "../assets/grade-3-realistic.jpg";
import grade4 from "../assets/grade-4-realistic.jpg";
import subjectArabic from "../assets/subject-arabic.jpg";
import subjectMath from "../assets/subject-math.jpg";
import subjectScience from "../assets/subject-science.jpg";

const gradeImages = {
  1: grade1,
  2: grade2,
  3: grade3,
  4: grade4,
};

const subjectImages = {
  arabic: subjectArabic,
  math: subjectMath,
  science: subjectScience,
};

export function GradeIllustration({ grade }) {
  const src = gradeImages[grade] || gradeImages[1];

  return (
    <img
      src={src}
      className="grade-art"
      alt=""
      aria-hidden="true"
      draggable="false"
    />
  );
}

export function SubjectIcon({ subject }) {
  const src = subjectImages[subject] || subjectImages.math;

  return (
    <img
      src={src}
      className={`subject-art subject-art-${subject}`}
      alt=""
      aria-hidden="true"
      draggable="false"
    />
  );
}

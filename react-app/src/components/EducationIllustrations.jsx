import grade1Boy from "../assets/grade-1-boy.jpg";
import grade1Girl from "../assets/grade-1-girl.jpg";
import grade2Boy from "../assets/grade-2-boy.jpg";
import grade2Girl from "../assets/grade-2-girl.jpg";
import grade3Boy from "../assets/grade-3-boy.jpg";
import grade3Girl from "../assets/grade-3-girl.jpg";
import grade4Boy from "../assets/grade-4-boy.jpg";
import grade4Girl from "../assets/grade-4-girl.jpg";
import subjectArabic from "../assets/subject-arabic.jpg";
import subjectMath from "../assets/subject-math.jpg";
import subjectScience from "../assets/subject-science.jpg";

const gradeImages = {
  1: [grade1Boy, grade1Girl],
  2: [grade2Boy, grade2Girl],
  3: [grade3Boy, grade3Girl],
  4: [grade4Boy, grade4Girl],
};

const subjectImages = {
  arabic: subjectArabic,
  math: subjectMath,
  science: subjectScience,
};

export function GradeIllustration({ grade }) {
  const images = gradeImages[grade] || gradeImages[1];

  return (
    <span className="grade-art-pair" aria-hidden="true">
      {images.map((src, index) => (
        <img
          key={index}
          src={src}
          className="grade-art"
          alt=""
          draggable="false"
        />
      ))}
    </span>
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

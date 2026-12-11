import gradeOneMath from "../../data/curriculum/g1-math.json";
import gradeTwoMath from "../../data/curriculum/g2-math.json";
import gradeThreeMath from "../../data/curriculum/g3-math.json";
import gradeFourMath from "../../data/curriculum/g4-math.json";
import gradeOneArabic from "../../data/curriculum/g1-arabic.json";
import gradeTwoArabic from "../../data/curriculum/g2-arabic.json";
import gradeThreeArabic from "../../data/curriculum/g3-arabic.json";
import gradeFourArabic from "../../data/curriculum/g4-arabic.json";
import gradeThreeScience from "../../data/curriculum/g3-science.json";
import gradeFourScience from "../../data/curriculum/g4-science.json";

export const gradeOptions = [
  { value: 1, label: "الأول" },
  { value: 2, label: "الثاني" },
  { value: 3, label: "الثالث" },
  { value: 4, label: "الرابع" },
];

export const subjectOptions = [
  { value: "math", label: "الرياضيات" },
  { value: "arabic", label: "اللغة العربية" },
  { value: "science", label: "العلوم والحياة" },
];

export const curriculaBySubject = {
  math: { 1: gradeOneMath, 2: gradeTwoMath, 3: gradeThreeMath, 4: gradeFourMath },
  arabic: { 1: gradeOneArabic, 2: gradeTwoArabic, 3: gradeThreeArabic, 4: gradeFourArabic },
  science: { 3: gradeThreeScience, 4: gradeFourScience },
};

export function getAvailableGrades(subject) {
  return Object.keys(curriculaBySubject[subject] || {}).map(Number);
}

export function getCurriculum(grade, subject) {
  return curriculaBySubject[subject]?.[grade];
}

export function getUnits(curriculum) {
  if (curriculum.semesters) {
    return curriculum.semesters.flatMap((semester) =>
      semester.units.map((unit) => ({
        ...unit,
        semester: unit.semester || semester.id,
        semesterTitle: semester.title,
      })),
    );
  }

  return (curriculum.units || []).map((unit) => ({
    ...unit,
    semesterTitle: unit.semester === "second" ? "الفصل الثاني" : unit.semester === "first" ? "الفصل الأول" : undefined,
  }));
}

export function getGradeLabel(grade) {
  return gradeOptions.find((option) => option.value === Number(grade))?.label;
}

export function getSubjectLabel(subject) {
  return subjectOptions.find((option) => option.value === subject)?.label;
}

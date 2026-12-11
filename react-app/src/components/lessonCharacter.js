export function getLessonCharacter(subject, lesson) {
  if (subject === "arabic") return "bird";
  if (subject === "science") return "grandpa";
  if (subject === "math" && /جمع|طرح|الجمع|الطرح|إضافة|الإنقاص/.test(`${lesson.title} ${lesson.game?.title || ""}`)) {
    return "turtle";
  }
  if (subject === "math") return "bee";
  return "olive";
}

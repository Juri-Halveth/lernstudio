import { COURSE_ID, COURSE_VERSION, COURSE_STAGES, checkCourseAnswer } from "./catalog/course.mjs";

export const PRACTICE_SCHEMA = "halveth.course.practice.v1";
export const MAX_PRACTICE_BYTES = 128 * 1024;
const orderedIds = COURSE_STAGES.flatMap(stage => stage.lessons.map(lesson => lesson.id));

function hasFields(record, fields) {
  return record !== null && typeof record === "object" && !Array.isArray(record)
    && Object.keys(record).length === fields.length && fields.every(key => Object.hasOwn(record, key));
}

export function coursePractice(answers) {
  return { schema: PRACTICE_SCHEMA, courseId: COURSE_ID, courseVersion: COURSE_VERSION, answers };
}

// Accept only a continuous prefix of individually rechecked exercises from this course.
export function validateCoursePractice(value) {
  if (!hasFields(value, ["schema", "courseId", "courseVersion", "answers"])
    || value.schema !== PRACTICE_SCHEMA || value.courseId !== COURSE_ID || value.courseVersion !== COURSE_VERSION
    || !Array.isArray(value.answers) || value.answers.length > orderedIds.length) {
    throw new Error("INVALID_COURSE_PRACTICE");
  }
  const answers = [];
  for (const [index, item] of value.answers.entries()) {
    if (!hasFields(item, ["lessonId", "answer"]) || item.lessonId !== orderedIds[index]
      || typeof item.answer !== "string" || item.answer.length > 512 || !item.answer.isWellFormed()
      || /[\u0000-\u001f\u007f-\u009f]/u.test(item.answer) || !checkCourseAnswer(item.lessonId, item.answer)) {
      throw new Error("INVALID_COURSE_ANSWER");
    }
    answers.push({ lessonId: item.lessonId, answer: item.answer });
  }
  return answers;
}

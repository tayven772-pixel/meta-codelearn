import type { Progress } from '../data/academy';
import type { Course, CourseExercise, CourseQuizQuestion } from '../data/courses/types';

export const courseLessonKey = (languageId: string, lessonId: string) => `course:${languageId}:lesson:${lessonId}`;
export const courseCapstoneKey = (languageId: string) => `course:${languageId}:capstone`;
export function lessonIsComplete(progress: Progress, languageId: string, lessonId: string) {
  const key = courseLessonKey(languageId, lessonId);
  return progress.completedLessonIds.includes(key) && (progress.completedQuizLessonIds ?? []).includes(key);
}
export function capstoneIsComplete(progress: Progress, languageId: string) {
  return progress.completedLessonIds.includes(courseCapstoneKey(languageId));
}
export function courseSummary(progress: Progress, course: Course) {
  const completed = course.lessons.filter(lesson => lessonIsComplete(progress, course.languageId, lesson.id)).length;
  const finalPassed = capstoneIsComplete(progress, course.languageId);
  const nextLesson = course.lessons.find(lesson => !lessonIsComplete(progress, course.languageId, lesson.id));
  return { completed, total: course.lessons.length, finalPassed, nextLesson, complete: completed === course.lessons.length && finalPassed };
}
export function countCompletedCourseLessons(courses: readonly Course[], progress: Progress) {
  return courses.reduce((sum, course) => sum + courseSummary(progress, course).completed, 0);
}
// Keep case and significant internal whitespace, including Python indentation and string contents.
export function normalizeCourseAnswer(answer: string) {
  return answer.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').trim();
}
export function checkCourseAnswer(exercise: CourseExercise, answer: string) {
  const normalized = normalizeCourseAnswer(answer);
  return Boolean(normalized) && exercise.acceptedAnswers.some(expected => normalizeCourseAnswer(expected) === normalized);
}
export function checkCourseQuiz(questions: readonly CourseQuizQuestion[], answers: Record<number, number>) {
  const score = questions.reduce((total, question, index) => total + Number(answers[index] === question.answerIndex), 0);
  const required = Math.ceil(questions.length * 2 / 3);
  const allAnswered = questions.every((question, index) => Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] < question.options.length);
  return { score, required, passed: questions.length > 0 && allAnswered && score >= required };
}

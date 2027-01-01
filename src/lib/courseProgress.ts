import type { Progress, LearnerSkillLevel } from '../data/academy';
import type { Course, CourseExercise, CourseQuizQuestion } from '../data/courses/types';
import { rustProgressEngine } from './rustProgress';

export const courseLessonKey = (languageId: string, lessonId: string) => `course:${languageId}:lesson:${lessonId}`;
export const courseCapstoneKey = (languageId: string) => `course:${languageId}:capstone`;
export function lessonIsComplete(progress: Progress, languageId: string, lessonId: string) {
  const key = courseLessonKey(languageId, lessonId);
  return progress.completedLessonIds.includes(key) && (progress.completedQuizLessonIds ?? []).includes(key);
}
export function capstoneIsComplete(progress: Progress, languageId: string) {
  return progress.completedLessonIds.includes(courseCapstoneKey(languageId));
}
// The WASM core uses 32-bit masks. Longer or unrecognized course shapes retain JS semantics.
function rustCourseInputs(progress: Progress, course: Course) {
  const engine = rustProgressEngine();
  if (!engine || course.lessons.length > 32) return;
  let lessons = 0, quizzes = 0, intermediate = 0, advanced = 0;
  for (const [index, lesson] of course.lessons.entries()) {
    const key = courseLessonKey(course.languageId, lesson.id);
    const bit = 1 << index;
    if (progress.completedLessonIds.includes(key)) lessons |= bit;
    if ((progress.completedQuizLessonIds ?? []).includes(key)) quizzes |= bit;
    if (lesson.level === 'intermediate') intermediate |= bit;
    else if (lesson.level === 'advanced') advanced |= bit;
    else if (lesson.level !== 'beginner') return;
  }
  return { engine, n: course.lessons.length, lessons, quizzes, intermediate, advanced };
}
export function courseSummary(progress: Progress, course: Course) {
  const input = rustCourseInputs(progress, course);
  if (input) {
    const { engine, n, lessons, quizzes } = input;
    const finalPassed = capstoneIsComplete(progress, course.languageId);
    return {
      completed: engine.completed_count(n, lessons, quizzes),
      total: n,
      finalPassed,
      nextLesson: course.lessons[engine.next_lesson(n, lessons, quizzes)],
      complete: engine.course_complete(n, lessons, quizzes, Number(finalPassed)) === 1,
    };
  }
  const completed = course.lessons.filter(lesson => lessonIsComplete(progress, course.languageId, lesson.id)).length;
  const finalPassed = capstoneIsComplete(progress, course.languageId);
  const nextLesson = course.lessons.find(lesson => !lessonIsComplete(progress, course.languageId, lesson.id));
  return { completed, total: course.lessons.length, finalPassed, nextLesson, complete: completed === course.lessons.length && finalPassed };
}
// A learner's preference recommends a genuinely different existing course tier.
export function experienceLevel(progress: Progress): LearnerSkillLevel {
  return progress.skillLevel === 'intermediate' || progress.skillLevel === 'pro' ? progress.skillLevel : 'beginner';
}
export function recommendedCourseLesson(progress: Progress, course: Course) {
  const tier = { beginner: 0, intermediate: 1, advanced: 2 } as const;
  const requested = { beginner: 0, intermediate: 1, pro: 2 }[experienceLevel(progress)];
  const input = rustCourseInputs(progress, course);
  if (input) {
    const { engine, n, lessons, quizzes, intermediate, advanced } = input;
    return course.lessons[engine.recommend(n, lessons, quizzes, requested, intermediate, advanced)];
  }
  const unfinished = course.lessons.filter(lesson => !lessonIsComplete(progress, course.languageId, lesson.id));
  return unfinished.find(lesson => tier[lesson.level] >= requested) ?? unfinished[0];
}
export function requiredCheckpointAnswers(questionCount: number, experience: LearnerSkillLevel) {
  return experience === 'pro' ? questionCount : Math.ceil(questionCount * 2 / 3);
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
export function checkCourseQuiz(questions: readonly CourseQuizQuestion[], answers: Record<number, number>, experience: LearnerSkillLevel = 'beginner') {
  const score = questions.reduce((total, question, index) => total + Number(answers[index] === question.answerIndex), 0);
  const required = requiredCheckpointAnswers(questions.length, experience);
  const allAnswered = questions.every((question, index) => Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] < question.options.length);
  return { score, required, passed: questions.length > 0 && allAnswered && score >= required };
}

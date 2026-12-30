export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';
export type CourseQuizQuestion = { question: string; options: string[]; answerIndex: number; explanation: string };
export type CourseExercise = { prompt: string; starter: string; answerKind: 'code' | 'output'; acceptedAnswers: string[]; hint: string; explanation: string };
export type CourseLesson = { id: string; title: string; concept: string; level: CourseLevel; minutes: number; explanation: string; example: string; exercise: CourseExercise; quiz: CourseQuizQuestion[] };
export type JSONValue = null | boolean | number | string | JSONValue[] | { [key: string]: JSONValue };
export type CapstoneCase = { label: string; input: string; expectedOutput: string; args?: JSONValue[]; expectedValue?: JSONValue };
export type CourseCapstone = { title: string; description: string; starter: string; requirements: string[]; cases: CapstoneCase[]; hint: string; mode: 'javascript' | 'typescript' | 'web' | 'self-check'; files?: { html: string; css: string; js: string } };
export type Course = { languageId: string; title: string; description: string; lessons: CourseLesson[]; capstone: CourseCapstone };

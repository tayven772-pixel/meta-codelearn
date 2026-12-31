import { lessons, type LearnerSkillLevel, type Progress } from './academy';
import { courses } from './courses';
import { countCompletedCourseLessons } from '../lib/courseProgress';

export const learnerSkillLevels: {
  id: LearnerSkillLevel;
  label: string;
  description: string;
}[] = [
  { id: 'beginner', label: 'Beginner', description: 'Start with fundamentals and worked examples.' },
  { id: 'intermediate', label: 'Intermediate', description: 'Start at intermediate lessons with less guidance.' },
  { id: 'pro', label: 'Pro', description: 'Start at advanced lessons and aim for perfect checkpoints.' },
];

const levelNames = [
  'Newcomer',
  'Curious Coder',
  'Code Scout',
  'Idea Builder',
  'Logic Learner',
  'Pattern Finder',
  'Problem Solver',
  'Code Creator',
  'Project Maker',
  'Meta Master',
];

export const milestoneRewards = [
  {
    id: 'first-step',
    title: 'First Steps',
    description: 'Complete your first lesson.',
    lessonsRequired: 1,
    xpReward: 50,
  },
  {
    id: 'foundation-builder',
    title: 'Foundation Builder',
    description: 'Complete three different lessons.',
    lessonsRequired: 3,
    xpReward: 100,
  },
  {
    id: 'trailblazer',
    title: 'Trailblazer',
    description: `Complete ${lessons.length} lessons across the academy.`,
    lessonsRequired: lessons.length,
    xpReward: 150,
  },
];

export function getProgressionStats(progress: Progress) {
  const legacyCompleted = new Set(progress.completedLessonIds.filter(id => lessons.some(lesson => lesson.id === id))).size;
  const completedLessonCount = legacyCompleted + countCompletedCourseLessons(courses, progress);
  const rewards = milestoneRewards.map((reward) => ({
    ...reward,
    progress: Math.min(completedLessonCount, reward.lessonsRequired),
    earned: completedLessonCount >= reward.lessonsRequired,
  }));
  const xp = completedLessonCount * 100
    + rewards.reduce((total, reward) => total + (reward.earned ? reward.xpReward : 0), 0);
  const level = Math.min(levelNames.length, Math.floor(xp / 100) + 1);
  const xpIntoLevel = level === levelNames.length ? 100 : xp % 100;

  return {
    completedLessonCount,
    xp,
    level,
    levelName: levelNames[level - 1],
    xpIntoLevel,
    xpToNextLevel: level === levelNames.length ? 0 : 100 - xpIntoLevel,
    levelProgress: xpIntoLevel,
    rewards,
    earnedRewardCount: rewards.filter((reward) => reward.earned).length,
  };
}
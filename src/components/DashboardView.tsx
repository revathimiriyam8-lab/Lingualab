import { ArrowRight, Bookmark, CheckCircle2, Flame } from 'lucide-react';
import type { WorkspacePayload } from '../shared/types';
import { CourseArtwork } from './CourseArtwork';
import type { WorkspaceTab } from './WorkspaceShell';

interface DashboardViewProps {
  workspace: WorkspacePayload;
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenCourse: (courseId: string) => void;
}

export function DashboardView({ workspace, onNavigate, onOpenCourse }: DashboardViewProps) {
  const { user, stats, courses, enrolledCourseIds, lessons, completedLessonIds, bookmarkedLessonIds, vocab, plannedSessions } = workspace;

  const enrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const goalPct = Math.min(100, Math.round((stats.todayMinutes / Math.max(1, user.dailyGoalMinutes)) * 100));
  const maxBar = Math.max(user.dailyGoalMinutes, ...stats.weeklySeries.map((d) => d.minutes), 15);

  const nextLesson = lessons.find(
    (l) => enrolledCourseIds.includes(l.courseId) && !completedLessonIds.includes(l.id)
  ) ?? lessons[0];
  const nextCourse = nextLesson ? courses.find((c) => c.id === nextLesson.courseId) : undefined;

  const dueWords = vocab.filter((v) => v.status === 'difficult' || v.status === 'learning').slice(0, 4);
  const upcomingSessions = plannedSessions.filter((s) => !s.completed).slice(0, 3);

  // SVG progress ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - goalPct / 100);

  return (
    <div className="space-y-8">
      {/* Greeting + Daily Goal Focal Row */}
      <div className="grid gap-6 rounded-xl border border-[#E4DCD0] bg-white p-6 md:grid-cols-12 md:items-center dark:border-[#2C322E] dark:bg-[#1E2220]">
        <div className="md:col-span-8">
          <p className="text-sm font-medium text-[#268D6D] dark:text-[#4BB894]">
            {enrolledCourses.length} enrolled {enrolledCourses.length === 1 ? 'language' : 'languages'}
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Good to see you, {user.name.split(' ')[0]}.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#58615C] dark:text-[#AEB5B0]">
            {stats.todayMinutes >= user.dailyGoalMinutes
              ? `Daily goal reached with ${stats.todayMinutes} minutes logged today.`
              : `${Math.max(0, user.dailyGoalMinutes - stats.todayMinutes)} minutes left to hit today’s ${user.dailyGoalMinutes}-minute study target.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {nextLesson && (
              <button
                type="button"
                onClick={() => onOpenCourse(nextLesson.courseId)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#CF523C]"
              >
                Continue: {nextLesson.title}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('vocabulary')}

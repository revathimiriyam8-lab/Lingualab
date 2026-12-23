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
              className="whitespace-nowrap rounded-lg border border-[#DCD3C6] px-4 py-2 text-sm font-medium text-[#1F2421] transition-colors hover:bg-[#F2ECE3] dark:border-[#383F3B] dark:text-[#F2EFE9] dark:hover:bg-[#272C29]"
            >
              Review flashcards
            </button>
          </div>
        </div>

        <div className="flex items-center gap-5 md:col-span-4 md:justify-end">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-[#F2ECE3] dark:text-[#2D332F]"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke={goalPct >= 100 ? '#268D6D' : '#E8644C'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <span className="absolute font-mono text-lg font-semibold tabular-nums">{goalPct}%</span>
          </div>
          <div>
            <p className="text-sm font-semibold">Daily Goal</p>
            <p className="mt-0.5 font-mono text-sm tabular-nums text-[#58615C] dark:text-[#AEB5B0]">
              {stats.todayMinutes} / {user.dailyGoalMinutes} min
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#E8644C]">
              <Flame className="h-3.5 w-3.5" />
              <span className="tabular-nums">{stats.streakDays} day streak</span>
            </p>
          </div>
        </div>
      </div>

      {/* Flat 4-metric overview strip */}
      <div className="grid grid-cols-2 gap-6 border-y border-[#E4DCD0] py-6 lg:grid-cols-4 dark:border-[#2B312D]">
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Completed lessons</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">
            {stats.completedLessonsCount}
            <span className="text-sm font-normal text-[#757D78] dark:text-[#8E9691]"> / {stats.totalLessonsCount}</span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Vocabulary mastered</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#268D6D] dark:text-[#4BB894]">
            {stats.masteredVocabCount}
            <span className="text-sm font-normal text-[#757D78] dark:text-[#8E9691]"> / {stats.totalVocabCount}</span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Quiz average</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">
            {stats.attemptsCount > 0 ? `${stats.quizAveragePercent}%` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-[#757D78] tabular-nums dark:text-[#8E9691]">
            {stats.attemptsCount} scored {stats.attemptsCount === 1 ? 'attempt' : 'attempts'}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Total study time</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">{stats.totalStudyMinutes} min</p>
        </div>
      </div>

      {/* Weekly Progress Chart + Continue Learning */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-7 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-lg font-semibold">Weekly study progress</h3>
            <span className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
              Target {user.dailyGoalMinutes} min/day
            </span>
          </div>

          <div className="mt-6 h-48">
            <svg viewBox="0 0 420 175" className="h-full w-full" role="img" aria-label="Weekly study minutes bar chart">
              {/* Target reference line */}
              {(() => {
                const targetY = 140 - (user.dailyGoalMinutes / maxBar) * 120;
                return (
                  <g>
                    <line
                      x1="0"
                      x2="420"
                      y1={targetY}
                      y2={targetY}
                      stroke="#268D6D"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      opacity="0.7"
                    />
                  </g>
                );
              })()}
              {stats.weeklySeries.map((day, idx) => {
                const barW = 36;
                const gap = 24;
                const x = 12 + idx * (barW + gap);
                const h = Math.max(day.minutes > 0 ? 6 : 2, (day.minutes / maxBar) * 120);
                const y = 140 - h;
                const hitGoal = day.minutes >= user.dailyGoalMinutes;
                return (
                  <g key={day.date}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="6"
                      fill={hitGoal ? '#268D6D' : day.minutes > 0 ? '#E8644C' : '#E4DCD0'}
                      className={day.minutes === 0 ? 'dark:fill-[#2E3430]' : ''}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      className="fill-[#58615C] font-mono dark:fill-[#AEB5B0]"
                    >
                      {day.minutes > 0 ? `${day.minutes}` : ''}
                    </text>
                    <text
                      x={x + barW / 2}
                      y="162"
                      textAnchor="middle"
                      fontSize="11"
                      className="fill-[#58615C] dark:fill-[#AEB5B0]"
                    >
                      {day.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-5 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">Up next</h3>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="text-xs font-medium text-[#E8644C] hover:underline"
            >
              Open planner
            </button>
          </div>

          {upcomingSessions.length > 0 ? (
            <ul className="mt-4 divide-y divide-[#EDE6DA] dark:divide-[#2C322E]">
              {upcomingSessions.map((session) => (
                <li key={session.id} className="py-3 first:pt-1">
                  <p className="text-sm font-medium">{session.title}</p>
                  <p className="mt-0.5 text-xs text-[#58615C] tabular-nums dark:text-[#98A09B]">
                    {session.date} · {session.timeSlot} · {session.durationMinutes} min · {session.language}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[#58615C] dark:text-[#AEB5B0]">
              No upcoming sessions scheduled. Add a lesson slot in the Study Planner.
            </p>
          )}

          {nextCourse && nextLesson && (
            <div className="mt-5 border-t border-[#EDE6DA] pt-4 dark:border-[#2C322E]">
              <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Bookmarked & active</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{nextLesson.title}</p>
                  <p className="text-xs text-[#58615C] dark:text-[#98A09B]">
                    {nextCourse.language} · {nextLesson.type} · {bookmarkedLessonIds.length} bookmarked
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCourse(nextCourse.id)}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-[#1F2421] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#323A35] dark:bg-[#F2EFE9] dark:text-[#1F2421]"
                >
                  Open
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Enrolled Courses */}
      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-semibold">Current learning languages</h3>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="text-sm font-medium text-[#E8644C] hover:underline"
          >
            Browse all courses
          </button>
        </div>
        {enrolledCourses.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#D4CBBF] p-8 text-center dark:border-[#3A403C]">
            <p className="text-sm text-[#58615C] dark:text-[#AEB5B0]">
              You haven’t enrolled in any courses yet. Visit the Language Library to start a learning path.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="mt-4 rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]"
            >
              Open Language Library
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {enrolledCourses.map((course) => {
              const cLessons = lessons.filter((l) => l.courseId === course.id);
              const done = cLessons.filter((l) => completedLessonIds.includes(l.id)).length;
              const pct = cLessons.length > 0 ? Math.round((done / cLessons.length) * 100) : 0;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onOpenCourse(course.id)}
                  className="group overflow-hidden rounded-xl border border-[#E4DCD0] bg-white text-left transition-colors hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220] dark:hover:border-[#434B46]"
                >
                  <CourseArtwork course={course} className="aspect-[16/9] w-full" />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                      <span>{course.language} · {course.level}</span>
                      <span className="font-mono tabular-nums">{done}/{cLessons.length} lessons</span>
                    </div>
                    <p className="mt-1.5 font-display text-base font-semibold">{course.title}</p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F2ECE3] dark:bg-[#2C322E]">
                      <div
                        className="h-full rounded-full bg-[#268D6D] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Words to revisit */}
      {dueWords.length > 0 && (
        <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">Words flagged for revision</h3>
            <button
              type="button"
              onClick={() => onNavigate('vocabulary')}
              className="text-sm font-medium text-[#268D6D] hover:underline dark:text-[#4BB894]"
            >
              Open Vocabulary Studio
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dueWords.map((word) => (
              <div key={word.id} className="border-t border-[#EDE6DA] pt-3 dark:border-[#2E3430]">
                <div className="flex items-center justify-between gap-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                  <span>{word.language}</span>
                  <span className={word.status === 'difficult' ? 'text-[#C94C35] dark:text-[#F59A89]' : 'text-[#B9771E] dark:text-[#E5B060]'}>
                    {word.status === 'difficult' ? 'Difficult' : 'Learning'}
                  </span>
                </div>
                <p className="mt-1 font-display text-lg font-semibold">{word.word}</p>
                <p className="mt-0.5 text-sm text-[#58615C] dark:text-[#AEB5B0]">{word.translation}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 text-xs text-[#757D78] dark:text-[#8E9691]">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#268D6D]" />
              {stats.masteredVocabCount} mastered
            </span>
            <span className="inline-flex items-center gap-1">
              <Bookmark className="h-3.5 w-3.5 text-[#E8644C]" />
              {bookmarkedLessonIds.length} bookmarked lessons
            </span>
          </div>
        </section>
      )}
    </div>
  );
}

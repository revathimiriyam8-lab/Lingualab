import type { WorkspacePayload } from '../shared/types';

interface AnalyticsViewProps {
  workspace: WorkspacePayload;
}

export function AnalyticsView({ workspace }: AnalyticsViewProps) {
  const { stats, studyLogs, exerciseAttempts, listeningAttempts } = workspace;

  const maxMonthly = Math.max(...stats.monthlySeries.map((m) => m.minutes), 30);
  const maxWeekly = Math.max(...stats.weeklySeries.map((w) => w.minutes), workspace.user.dailyGoalMinutes, 20);
  const totalVocab = Math.max(1, stats.totalVocabCount);
  const masteredPct = Math.round((stats.masteredVocabCount / totalVocab) * 100);
  const learningPct = Math.round((stats.learningVocabCount / totalVocab) * 100);
  const difficultPct = Math.round((stats.difficultVocabCount / totalVocab) * 100);

  return (
    <div className="space-y-8">
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 gap-6 border-b border-[#E4DCD0] pb-6 lg:grid-cols-4 dark:border-[#2B312D]">
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Study streak</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#E8644C]">{stats.streakDays} days</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Total study time</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{stats.totalStudyMinutes} min</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Lesson completion</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#268D6D] dark:text-[#4BB894]">
            {stats.totalLessonsCount > 0 ? Math.round((stats.completedLessonsCount / stats.totalLessonsCount) * 100) : 0}%
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Quiz average</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
            {stats.attemptsCount > 0 ? `${stats.quizAveragePercent}%` : '—'}
          </p>
        </div>
      </div>

      {/* Weekly & Monthly Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <h2 className="text-lg font-semibold">Weekly minutes</h2>
          <div className="mt-5 h-48">
            <svg viewBox="0 0 400 175" className="h-full w-full" role="img" aria-label="Weekly study chart">
              {stats.weeklySeries.map((day, idx) => {
                const x = 14 + idx * 55;
                const h = Math.max(day.minutes > 0 ? 6 : 2, (day.minutes / maxWeekly) * 125);
                const y = 142 - h;
                return (
                  <g key={day.date}>
                    <rect
                      x={x}
                      y={y}
                      width="34"
                      height={h}
                      rx="5"
                      fill={day.minutes >= day.goal ? '#268D6D' : day.minutes > 0 ? '#E8644C' : '#E4DCD0'}
                    />
                    <text x={x + 17} y={y - 6} textAnchor="middle" fontSize="10" className="fill-[#58615C] font-mono dark:fill-[#AEB5B0]">
                      {day.minutes > 0 ? day.minutes : ''}
                    </text>
                    <text x={x + 17} y="162" textAnchor="middle" fontSize="11" className="fill-[#58615C] dark:fill-[#AEB5B0]">
                      {day.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <h2 className="text-lg font-semibold">Monthly trend (4 weeks)</h2>
          <div className="mt-5 h-48">
            <svg viewBox="0 0 400 175" className="h-full w-full" role="img" aria-label="Monthly study trend chart">
              {(() => {
                const pts = stats.monthlySeries.map((m, idx) => {
                  const x = 45 + idx * 102;
                  const y = 138 - (m.minutes / maxMonthly) * 112;
                  return { ...m, x, y };
                });
                const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');
                return (
                  <g>
                    <polyline
                      points={polyline}
                      fill="none"
                      stroke="#268D6D"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {pts.map((p) => (
                      <g key={p.label}>
                        <circle cx={p.x} cy={p.y} r="5" fill="#E8644C" />
                        <text x={p.x} y={p.y - 12} textAnchor="middle" fontSize="10" className="fill-[#58615C] font-mono dark:fill-[#AEB5B0]">
                          {p.minutes}m
                        </text>
                        <text x={p.x} y="162" textAnchor="middle" fontSize="11" className="fill-[#58615C] dark:fill-[#AEB5B0]">
                          {p.label}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })()}
            </svg>
          </div>
        </section>
      </div>

      {/* Vocabulary Mastery Breakdown */}
      <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Vocabulary mastery distribution</h2>
          <span className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
            {stats.totalVocabCount} total words
          </span>
        </div>
        <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-[#F2ECE3] dark:bg-[#2C322E]">
          <div style={{ width: `${masteredPct}%` }} className="bg-[#268D6D]" />
          <div style={{ width: `${learningPct}%` }} className="bg-[#B9771E]" />
          <div style={{ width: `${difficultPct}%` }} className="bg-[#E8644C]" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <p><span className="font-mono font-semibold tabular-nums text-[#268D6D]">{stats.masteredVocabCount}</span> mastered</p>
          <p><span className="font-mono font-semibold tabular-nums text-[#B9771E]">{stats.learningVocabCount}</span> learning</p>
          <p><span className="font-mono font-semibold tabular-nums text-[#E8644C]">{stats.difficultVocabCount}</span> difficult</p>
          <p><span className="font-mono font-semibold tabular-nums text-[#58615C] dark:text-[#98A09B]">{Math.max(0, stats.totalVocabCount - stats.masteredVocabCount - stats.learningVocabCount - stats.difficultVocabCount)}</span> new</p>
        </div>
      </section>

      {/* Progress by Language Table */}
      <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
        <h2 className="text-lg font-semibold">Progress by language</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4DCD0] text-xs font-medium text-[#58615C] dark:border-[#2C322E] dark:text-[#98A09B]">
                <th className="py-2.5 pr-4">Language</th>
                <th className="py-2.5 px-4">Lessons completed</th>
                <th className="py-2.5 pl-4 text-right">Mastered words</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE6DA] dark:divide-[#292F2B]">
              {stats.languageBreakdown.map((row) => (
                <tr key={row.language}>
                  <td className="py-3 pr-4 font-medium">{row.language}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#58615C] dark:text-[#AEB5B0]">
                    {row.completedLessons} / {row.totalLessons}
                  </td>
                  <td className="py-3 pl-4 text-right font-mono tabular-nums text-[#268D6D] dark:text-[#4BB894]">
                    {row.masteredVocab}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Activity Log */}
      <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
        <h2 className="text-lg font-semibold">Recent learning activity</h2>
        <p className="mt-1 text-xs text-[#58615C] dark:text-[#98A09B]">
          {exerciseAttempts.length} exercise attempts · {listeningAttempts.length} listening checks · {studyLogs.length} logged sessions
        </p>
        {studyLogs.length === 0 ? (
          <p className="mt-4 text-sm text-[#58615C] dark:text-[#AEB5B0]">
            Complete a lesson, flip flashcards, or submit an exercise to start filling your activity timeline.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#EDE6DA] dark:divide-[#2C322E]">
            {studyLogs.slice(0, 12).map((log) => (
              <li key={log.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
                <div>
                  <span className="font-medium">{log.detail}</span>
                  <span className="ml-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                    {log.language} · {log.category}
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
                  +{log.minutes} min · {log.date}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

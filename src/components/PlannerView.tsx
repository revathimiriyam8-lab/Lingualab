import { useState, type FormEvent } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { WorkspacePayload } from '../shared/types';

interface PlannerViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

export function PlannerView({ workspace, onUpdateWorkspace }: PlannerViewProps) {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const monthName = today.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState(workspace.user.preferredLanguage);
  const [timeSlot, setTimeSlot] = useState('18:00');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [notes, setNotes] = useState('');

  // Quick study log
  const [logMins, setLogMins] = useState(15);
  const [logLang, setLogLang] = useState(workspace.user.preferredLanguage);
  const [logDetail, setLogDetail] = useState('');

  const plannedDates = new Set(workspace.plannedSessions.map((s) => s.date));
  const loggedDates = new Set(workspace.studyLogs.map((l) => l.date));
  const daySessions = workspace.plannedSessions.filter((s) => s.date === selectedDate);
  const revisionReminders = workspace.vocab.filter((v) => v.status === 'difficult' || v.status === 'new').slice(0, 5);

  const languages = Array.from(new Set(workspace.courses.map((c) => c.language)));

  async function handleAddSession(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const ws = await api.addPlannedSession({
      title: title.trim(),
      language,
      date: selectedDate,
      timeSlot,
      durationMinutes,
      notes: notes.trim(),
    });
    onUpdateWorkspace(ws);
    setTitle('');
    setNotes('');
  }

  async function handleQuickLog(e: FormEvent) {
    e.preventDefault();
    const ws = await api.logStudy({
      minutes: logMins,
      language: logLang,
      category: 'review',
      detail: logDetail.trim() || `Self-paced ${logLang} review`,
    });
    onUpdateWorkspace(ws);
    setLogDetail('');
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Calendar */}
        <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-5 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">{monthName}</h2>
            <span className="text-xs text-[#58615C] dark:text-[#98A09B]">UTC calendar</span>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#757D78] dark:text-[#8E9691]">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} className="py-1">{d}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`pad-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const isSelected = dateKey === selectedDate;
              const isToday = dateKey === todayStr;
              const hasPlan = plannedDates.has(dateKey);
              const hasLog = loggedDates.has(dateKey);
              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDate(dateKey)}
                  className={`flex h-10 flex-col items-center justify-center rounded-lg font-mono text-xs tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-[#E8644C] font-semibold text-white'
                      : isToday
                        ? 'border border-[#268D6D] font-semibold text-[#1F2421] dark:text-[#F2EFE9]'
                        : 'hover:bg-[#F2ECE3] dark:hover:bg-[#262B28]'
                  }`}
                >
                  <span>{dayNum}</span>
                  {(hasPlan || hasLog) && (
                    <span
                      className={`mt-0.5 text-[8px] leading-none ${
                        isSelected ? 'text-white' : hasLog ? 'text-[#268D6D]' : 'text-[#E8644C]'
                      }`}
                    >
                      {hasLog ? '■' : '○'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-[#58615C] dark:text-[#98A09B]">
            <span className="text-[#268D6D]">■</span> Study logged · <span className="text-[#E8644C]">○</span> Lesson scheduled
          </p>
        </section>

        {/* Schedule Form + Day Sessions */}
        <section className="space-y-5 rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-7 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">Schedule for {selectedDate}</h2>
            <span className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
              Goal: {workspace.user.dailyGoalMinutes} min/day
            </span>
          </div>

          <form onSubmit={handleAddSession} className="grid gap-3 border-b border-[#EDE6DA] pb-5 sm:grid-cols-12 dark:border-[#2C322E]">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Lesson or review title"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm sm:col-span-6 dark:border-[#373D39] dark:bg-[#161917]"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm sm:col-span-3 dark:border-[#373D39] dark:bg-[#161917]"
            >
              {languages.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <input
              type="time"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-2.5 py-2 font-mono text-sm sm:col-span-3 dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note or focus goal"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm sm:col-span-6 dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              type="number"
              min={5}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 font-mono text-sm tabular-nums sm:col-span-3 dark:border-[#373D39] dark:bg-[#161917]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#E8644C] px-3 py-2 text-sm font-semibold text-white hover:bg-[#CF523C] sm:col-span-3"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          {daySessions.length === 0 ? (
            <p className="text-sm text-[#58615C] dark:text-[#AEB5B0]">
              Nothing scheduled on {selectedDate}. Use the form above to reserve focused study time.

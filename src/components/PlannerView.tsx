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

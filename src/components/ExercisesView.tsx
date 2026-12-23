import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { ExerciseType, WorkspacePayload } from '../shared/types';

interface ExercisesViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

const TYPE_LABELS: Record<ExerciseType, string> = {
  multiple_choice: 'Multiple choice',
  fill_blank: 'Fill in the blank',
  word_order: 'Word ordering',
  sentence_completion: 'Sentence completion',
  matching: 'Matching',
  translation: 'Translation',
};

export function ExercisesView({ workspace, onUpdateWorkspace }: ExercisesViewProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | ExerciseType>('all');
  const [selectedId, setSelectedId] = useState(workspace.exercises[0]?.id ?? '');

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ correct: boolean; expected: string; explanation: string; points: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filtered = workspace.exercises.filter((ex) => typeFilter === 'all' || ex.type === typeFilter);
  const active = filtered.find((ex) => ex.id === selectedId) ?? filtered[0] ?? null;

  useEffect(() => {
    setSelectedOption(null);
    setTextAnswer('');
    setOrderedTokens([]);
    setMatches({});
    setFeedback(null);
  }, [active?.id]);

  const remainingTokens = (active?.tokens ?? []).filter(
    (tok) => {
      const total = (active?.tokens ?? []).filter((t) => t === tok).length;
      const used = orderedTokens.filter((t) => t === tok).length;
      return used < total;
    }
  );

  function canSubmit(): boolean {
    if (!active) return false;
    if (active.type === 'multiple_choice' || active.type === 'sentence_completion') return selectedOption !== null;
    if (active.type === 'fill_blank' || active.type === 'translation') return textAnswer.trim().length > 0;
    if (active.type === 'word_order') return orderedTokens.length === (active.tokens?.length ?? 0);
    if (active.type === 'matching') return Object.keys(matches).length === (active.matchingPairs?.length ?? 0);
    return false;
  }

  async function handleSubmit() {
    if (!active || !canSubmit()) return;
    setSubmitting(true);
    try {
      const payload =
        active.type === 'multiple_choice' || active.type === 'sentence_completion'
          ? { selectedIndex: selectedOption ?? -1 }
          : active.type === 'fill_blank' || active.type === 'translation'
            ? { textAnswer }
            : active.type === 'word_order'
              ? { orderedTokens }
              : { matches };

      const res = await api.submitExercise(active.id, payload);
      setFeedback({
        correct: res.correct,
        expected: res.expectedAnswer,
        explanation: res.explanation,
        points: res.attempt.score,
      });
      onUpdateWorkspace(res.workspace);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F2ECE3] p-1 w-fit dark:bg-[#232825]">
        {(['all', 'multiple_choice', 'fill_blank', 'word_order', 'sentence_completion', 'matching', 'translation'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              typeFilter === t
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}
          >
            {t === 'all' ? 'All types' : TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {filtered.map((ex) => {
            const isActive = active?.id === ex.id;
            const lastAttempt = workspace.exerciseAttempts.find((a) => a.exerciseId === ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedId(ex.id)}
                className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                  isActive
                    ? 'border-[#E8644C] bg-white dark:border-[#E8644C] dark:bg-[#1E2220]'
                    : 'border-[#E4DCD0] bg-white hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                  <span>{ex.language} · {TYPE_LABELS[ex.type]}</span>
                  <span className="font-mono tabular-nums">{ex.points} pts</span>
                </div>
                <p className="mt-1 font-display text-base font-semibold">{ex.title}</p>
                {lastAttempt && (
                  <p className={`mt-1 text-xs ${lastAttempt.correct ? 'text-[#268D6D] dark:text-[#4BB894]' : 'text-[#C94C35] dark:text-[#F59A89]'}`}>
                    Last attempt: {lastAttempt.correct ? 'Passed' : 'Needs review'}
                  </p>
                )}

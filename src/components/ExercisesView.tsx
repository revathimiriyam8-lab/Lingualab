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
              </button>
            );
          })}
        </div>

        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
            {active ? (
              <div className="space-y-5">
                <div className="border-b border-[#EDE6DA] pb-4 dark:border-[#2C322E]">
                  <p className="text-xs font-medium text-[#268D6D] dark:text-[#4BB894]">
                    {active.language} · {active.level} · {TYPE_LABELS[active.type]} · {active.points} points
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">{active.title}</h2>
                  <p className="mt-2 text-base text-[#1F2421] dark:text-[#F2EFE9]">{active.prompt}</p>
                  {active.context && (
                    <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">{active.context}</p>
                  )}
                </div>

                {/* Type-specific interaction */}
                {(active.type === 'multiple_choice' || active.type === 'sentence_completion') && (
                  <div className="space-y-2.5">
                    {(active.options ?? []).map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(idx)}
                        className={`block w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                          selectedOption === idx
                            ? 'border-[#E8644C] bg-[#FCECE8] font-medium text-[#9D2E1A] dark:bg-[#38231F] dark:text-[#F8B4A7]'
                            : 'border-[#E4DCD0] hover:bg-[#FAF7F2] dark:border-[#303632] dark:hover:bg-[#242926]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {(active.type === 'fill_blank' || active.type === 'translation') && (
                  <div>
                    <label htmlFor="ex-text-answer" className="block text-sm font-medium">
                      Your answer
                    </label>
                    <input
                      id="ex-text-answer"
                      type="text"
                      value={textAnswer}
                      onChange={(e) => setTextAnswer(e.target.value)}
                      placeholder="Type your response here..."
                      className="mt-2 w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-4 py-3 text-sm focus:border-[#E8644C] focus:outline-none dark:border-[#373D39] dark:bg-[#161917]"
                    />
                  </div>
                )}

                {active.type === 'word_order' && (
                  <div className="space-y-4">
                    <div className="min-h-[58px] rounded-lg border border-dashed border-[#CFC4B5] bg-[#FAF7F2] p-3 dark:border-[#3A403C] dark:bg-[#161917]">
                      {orderedTokens.length === 0 ? (
                        <p className="text-sm text-[#757D78] dark:text-[#8E9691]">
                          Click word blocks below in order to build the sentence.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {orderedTokens.map((tok, i) => (
                            <button
                              key={`${tok}-${i}`}
                              type="button"
                              onClick={() => setOrderedTokens((prev) => prev.filter((_, idx) => idx !== i))}
                              className="rounded-lg bg-[#1F2421] px-3 py-1.5 text-sm font-medium text-white dark:bg-[#F2EFE9] dark:text-[#1F2421]"
                            >
                              {tok}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {remainingTokens.map((tok, i) => (
                        <button
                          key={`${tok}-pool-${i}`}
                          type="button"
                          onClick={() => setOrderedTokens((prev) => [...prev, tok])}
                          className="rounded-lg border border-[#DCD3C6] bg-white px-3.5 py-2 text-sm font-medium hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:bg-[#232825]"
                        >
                          {tok}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {active.type === 'matching' && active.matchingPairs && (
                  <div className="space-y-3">
                    {active.matchingPairs.map((pair) => (
                      <div key={pair.id} className="grid items-center gap-3 rounded-lg border border-[#E4DCD0] p-3 sm:grid-cols-2 dark:border-[#303632]">
                        <span className="font-display text-base font-semibold">{pair.left}</span>
                        <select
                          aria-label={`Match for ${pair.left}`}
                          value={matches[pair.id] ?? ''}
                          onChange={(e) => setMatches((prev) => ({ ...prev, [pair.id]: e.target.value }))}
                          className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
                        >
                          <option value="">Choose meaning...</option>
                          {(active.matchingRightChoices ?? []).map((choice) => (
                            <option key={choice} value={choice}>{choice}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                {feedback && (
                  <div
                    className={`rounded-lg border p-4 text-sm ${
                      feedback.correct
                        ? 'border-[#268D6D]/40 bg-[#E5F4EE] text-[#1A5945] dark:bg-[#1D3029] dark:text-[#A8DFCA]'
                        : 'border-[#E8644C]/40 bg-[#FCECE8] text-[#9D2E1A] dark:bg-[#3A221D] dark:text-[#F8B4A7]'
                    }`}
                  >
                    <p className="flex items-center gap-2 font-semibold">
                      {feedback.correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {feedback.correct ? `Correct! +${feedback.points} points` : 'Not quite right'}
                    </p>
                    <p className="mt-1">{feedback.explanation}</p>
                    {!feedback.correct && (
                      <p className="mt-1 font-mono text-xs">Accepted answer: {feedback.expected}</p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOption(null);
                      setTextAnswer('');
                      setOrderedTokens([]);
                      setMatches({});
                      setFeedback(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={!canSubmit() || submitting}
                    onClick={handleSubmit}
                    className="rounded-lg bg-[#E8644C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CF523C] disabled:opacity-50"
                  >
                    {submitting ? 'Scoring...' : 'Check answer'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#58615C]">No exercises available for this filter.</p>
            )}
          </div>

          {/* Attempt History */}
          <div className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
            <h3 className="text-base font-semibold">Attempt history</h3>
            {workspace.exerciseAttempts.length === 0 ? (
              <p className="mt-2 text-sm text-[#58615C] dark:text-[#AEB5B0]">
                Scored attempts will appear here once you complete your first exercise.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#EDE6DA] dark:divide-[#2C322E]">
                {workspace.exerciseAttempts.slice(0, 8).map((att) => (
                  <div key={att.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
                    <div className="min-w-0">
                      <span className="font-medium">{att.exerciseTitle}</span>
                      <span className="ml-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                        {att.language} · {TYPE_LABELS[att.exerciseType]}
                      </span>
                    </div>
                    <span className={`font-mono text-xs font-semibold tabular-nums ${att.correct ? 'text-[#268D6D] dark:text-[#4BB894]' : 'text-[#C94C35] dark:text-[#F59A89]'}`}>
                      {att.score}/{att.maxScore} pts · {att.correct ? 'Pass' : 'Retry'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

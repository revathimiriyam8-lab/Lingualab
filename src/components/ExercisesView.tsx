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

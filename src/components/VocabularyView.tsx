import { useMemo, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Layers, Plus, RotateCw, Search, Shuffle, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { CourseLevel, VocabStatus, WorkspacePayload } from '../shared/types';

interface VocabularyViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

const STATUS_LABELS: Record<VocabStatus, string> = {
  new: 'New',
  learning: 'Learning',
  mastered: 'Mastered',
  difficult: 'Difficult',
};

const STATUS_TEXT_CLASS: Record<VocabStatus, string> = {
  new: 'text-[#58615C] dark:text-[#98A09B]',
  learning: 'text-[#B9771E] dark:text-[#E5B060]',
  mastered: 'text-[#268D6D] dark:text-[#4BB894]',
  difficult: 'text-[#C94C35] dark:text-[#F59A89]',
};

export function VocabularyView({ workspace, onUpdateWorkspace }: VocabularyViewProps) {
  const [mode, setMode] = useState<'list' | 'flashcards'>('list');
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | VocabStatus>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Add word form state
  const [wLang, setWLang] = useState(workspace.user.preferredLanguage || 'Spanish');
  const [wWord, setWWord] = useState('');
  const [wPhonetic, setWPhonetic] = useState('');
  const [wTranslation, setWTranslation] = useState('');
  const [wDef, setWDef] = useState('');
  const [wExample, setWExample] = useState('');
  const [wExampleTrans, setWExampleTrans] = useState('');
  const [wPos, setWPos] = useState('noun');
  const [wTopic, setWTopic] = useState('Daily Life');
  const [wDiff, setWDiff] = useState<CourseLevel>('Beginner');

  const languages = useMemo(() => {
    const set = new Set<string>(workspace.courses.map((c) => c.language));
    for (const v of workspace.vocab) set.add(v.language);
    return ['All', ...Array.from(set)];
  }, [workspace.courses, workspace.vocab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workspace.vocab.filter((v) => {
      if (langFilter !== 'All' && v.language !== langFilter) return false;
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (
        q &&
        !`${v.word} ${v.translation} ${v.definition} ${v.topic} ${v.language}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [workspace.vocab, langFilter, statusFilter, search]);

  const deck = useMemo(() => {
    const items = [...filtered];
    if (shuffleSeed > 0) {
      let s = shuffleSeed;
      for (let i = items.length - 1; i > 0; i--) {
        s = (s * 1664525 + 1013904223) >>> 0;
        const j = s % (i + 1);
        [items[i], items[j]] = [items[j], items[i]];
      }
    }
    return items;
  }, [filtered, shuffleSeed]);

  const safeIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex] ?? null;

  async function handleAddWord(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const ws = await api.addVocab({
        language: wLang,
        word: wWord.trim(),
        phonetic: wPhonetic.trim(),
        translation: wTranslation.trim(),
        definition: wDef.trim() || wTranslation.trim(),
        exampleSentence: wExample.trim(),
        exampleTranslation: wExampleTrans.trim(),
        partOfSpeech: wPos,
        topic: wTopic.trim() || 'Daily Life',
        difficulty: wDiff,
        status: 'new',
      });
      onUpdateWorkspace(ws);
      setShowAdd(false);
      setWWord(''); setWPhonetic(''); setWTranslation(''); setWDef(''); setWExample(''); setWExampleTrans('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save word.');
    }
  }

  async function markStatus(id: string, status: VocabStatus, fromFlashcard = false) {
    const ws = await api.updateVocab(id, { status, fromFlashcard });
    onUpdateWorkspace(ws);
    if (fromFlashcard && deck.length > 1) {
      setFlipped(false);
      setCardIndex((prev) => (prev + 1) % deck.length);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-[#F2ECE3] p-1 dark:bg-[#232825]">
          <button
            type="button"
            onClick={() => setMode('list')}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              mode === 'list'
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}
          >
            Word list
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('flashcards');
              setFlipped(false);
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              mode === 'flashcards'
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}

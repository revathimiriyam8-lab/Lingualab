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

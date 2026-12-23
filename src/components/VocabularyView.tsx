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
          >
            <Layers className="h-4 w-4" />
            Flashcards
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#757D78]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Search words or topics..."
              className="w-56 rounded-lg border border-[#E4DCD0] bg-white py-2 pl-9 pr-3 text-sm focus:border-[#E8644C] focus:outline-none dark:border-[#303632] dark:bg-[#1E2220]"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]"
          >
            <Plus className="h-4 w-4" />
            Add word
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCD0] pb-4 dark:border-[#2B312D]">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) => {
              setLangFilter(e.target.value);
              setCardIndex(0);
            }}
            className="rounded-lg border border-[#E4DCD0] bg-white px-3 py-1.5 text-xs font-medium dark:border-[#303632] dark:bg-[#1E2220]"
          >
            {languages.map((l) => (
              <option key={l} value={l}>{l === 'All' ? 'All languages' : l}</option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1">
            {(['all', 'new', 'learning', 'difficult', 'mastered'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCardIndex(0);
                }}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? 'bg-[#1F2421] text-white dark:bg-[#F2EFE9] dark:text-[#1F2421]'
                    : 'text-[#58615C] hover:bg-[#F2ECE3] dark:text-[#AEB5B0] dark:hover:bg-[#262B28]'
                }`}
              >
                {st === 'all' ? 'All' : STATUS_LABELS[st]}
              </button>
            ))}
          </div>
        </div>

        <p className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
          {filtered.length} {filtered.length === 1 ? 'word' : 'words'}
        </p>
      </div>

      {/* Add Word Form */}
      {showAdd && (
        <form
          onSubmit={handleAddWord}
          className="space-y-4 rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]"
        >
          <h3 className="text-lg font-semibold">Add vocabulary entry</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={wLang}
              onChange={(e) => setWLang(e.target.value)}
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            >
              {languages.filter((l) => l !== 'All').map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <input
              required
              value={wWord}
              onChange={(e) => setWWord(e.target.value)}
              placeholder="Word or phrase"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              value={wPhonetic}
              onChange={(e) => setWPhonetic(e.target.value)}
              placeholder="Phonetic hint (optional)"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              required
              value={wTranslation}
              onChange={(e) => setWTranslation(e.target.value)}
              placeholder="Translation"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              value={wPos}
              onChange={(e) => setWPos(e.target.value)}
              placeholder="Part of speech (noun, verb...)"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              value={wTopic}
              onChange={(e) => setWTopic(e.target.value)}
              placeholder="Topic (Travel, Food...)"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <select
              value={wDiff}
              onChange={(e) => setWDiff(e.target.value as CourseLevel)}
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <input
            value={wDef}
            onChange={(e) => setWDef(e.target.value)}
            placeholder="Definition / nuance note"
            className="w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={wExample}
              onChange={(e) => setWExample(e.target.value)}
              placeholder="Example sentence"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              value={wExampleTrans}
              onChange={(e) => setWExampleTrans(e.target.value)}
              placeholder="Example translation"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
          </div>
          {error && <p className="text-sm text-[#B83E29]">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-[#DCD3C6] px-4 py-2 text-sm dark:border-[#3A403C]">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]">
              Save word
            </button>
          </div>
        </form>
      )}

      {/* Flashcard Mode */}
      {mode === 'flashcards' ? (
        activeCard ? (
          <div className="mx-auto max-w-xl space-y-5">
            <div className="flex items-center justify-between text-xs text-[#58615C] dark:text-[#98A09B]">
              <span className="font-mono tabular-nums">
                Card {safeIndex + 1} / {deck.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 font-medium hover:text-[#1F2421] dark:hover:text-white"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle deck
              </button>
            </div>

            <div className="card-flip-perspective">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className={`card-flip-inner relative block h-72 w-full cursor-pointer text-left ${flipped ? 'is-flipped' : ''}`}
                aria-label="Flip flashcard"
              >
                {/* Front */}
                <div className="card-flip-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#E4DCD0] bg-white p-7 dark:border-[#2C322E] dark:bg-[#1E2220]">
                  <div className="flex items-center justify-between text-xs text-[#58615C] dark:text-[#98A09B]">
                    <span>{activeCard.language} · {activeCard.partOfSpeech} · {activeCard.topic}</span>
                    <span className={STATUS_TEXT_CLASS[activeCard.status]}>{STATUS_LABELS[activeCard.status]}</span>
                  </div>
                  <div className="text-center">
                    <p className="font-display text-4xl font-bold tracking-tight">{activeCard.word}</p>
                    {activeCard.phonetic && (
                      <p className="mt-2 font-mono text-sm text-[#58615C] dark:text-[#98A09B]">{activeCard.phonetic}</p>
                    )}
                  </div>
                  <p className="flex items-center justify-center gap-1.5 text-xs text-[#757D78] dark:text-[#8E9691]">
                    <RotateCw className="h-3.5 w-3.5" />
                    Click card to reveal translation
                  </p>
                </div>

                {/* Back */}
                <div className="card-flip-face card-flip-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#268D6D]/40 bg-[#F4FAF7] p-7 dark:border-[#268D6D]/50 dark:bg-[#1B2622]">
                  <div className="flex items-center justify-between text-xs text-[#268D6D] dark:text-[#4BB894]">
                    <span>{activeCard.word}</span>
                    <span>{activeCard.difficulty}</span>
                  </div>
                  <div className="text-center">
                    <p className="font-display text-2xl font-bold text-[#1F2421] dark:text-[#F2EFE9]">
                      {activeCard.translation}
                    </p>
                    <p className="mt-2 text-sm text-[#4C544F] dark:text-[#C5CBC7]">{activeCard.definition}</p>
                    {activeCard.exampleSentence && (
                      <div className="mt-4 border-t border-[#D2E4DB] pt-3 text-sm dark:border-[#2E423B]">
                        <p className="font-medium">{activeCard.exampleSentence}</p>
                        {activeCard.exampleTranslation && (
                          <p className="mt-0.5 text-xs text-[#58615C] dark:text-[#AEB5B0]">{activeCard.exampleTranslation}</p>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-center text-xs text-[#58615C] dark:text-[#98A09B]">Rate recall below</p>
                </div>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD3C6] px-3 py-2 text-sm hover:bg-[#F2ECE3] dark:border-[#3A403C]"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => markStatus(activeCard.id, 'difficult', true)}
                  className="whitespace-nowrap rounded-lg border border-[#E8644C] px-3 py-2 text-xs font-semibold text-[#C94C35] hover:bg-[#FCECE8] dark:text-[#F59A89] dark:hover:bg-[#3A221D]"
                >
                  Difficult
                </button>
                <button
                  type="button"
                  onClick={() => markStatus(activeCard.id, 'learning', true)}
                  className="whitespace-nowrap rounded-lg border border-[#B9771E] px-3 py-2 text-xs font-semibold text-[#9C6313] hover:bg-[#FBF1DF] dark:text-[#E5B060] dark:hover:bg-[#332919]"
                >
                  Learning
                </button>
                <button
                  type="button"
                  onClick={() => markStatus(activeCard.id, 'mastered', true)}
                  className="whitespace-nowrap rounded-lg bg-[#268D6D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E7358]"
                >
                  Mastered
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((prev) => (prev + 1) % deck.length);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD3C6] px-3 py-2 text-sm hover:bg-[#F2ECE3] dark:border-[#3A403C]"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#D4CBBF] p-10 text-center text-sm text-[#58615C] dark:border-[#3A403C] dark:text-[#AEB5B0]">
            No words match your current filter. Adjust filters or add a new word.
          </div>
        )
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D4CBBF] p-10 text-center text-sm text-[#58615C] dark:border-[#3A403C] dark:text-[#AEB5B0]">
          No vocabulary words match your search yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E4DCD0] bg-white dark:border-[#2C322E] dark:bg-[#1E2220]">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4DCD0] text-xs font-medium text-[#58615C] dark:border-[#2C322E] dark:text-[#98A09B]">
                <th className="px-5 py-3">Word</th>
                <th className="px-4 py-3">Translation</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE6DA] dark:divide-[#292F2B]">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#FAF7F2] dark:hover:bg-[#232825]">
                  <td className="px-5 py-3.5 align-top">
                    <p className="font-display text-base font-semibold">{item.word}</p>
                    {item.phonetic && (
                      <p className="font-mono text-xs text-[#757D78] dark:text-[#98A09B]">{item.phonetic}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-medium">{item.translation}</p>
                    {item.exampleSentence && (
                      <p className="mt-0.5 text-xs text-[#58615C] dark:text-[#98A09B]">{item.exampleSentence}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs text-[#58615C] dark:text-[#98A09B]">
                    {item.language} · {item.partOfSpeech} · {item.topic} · {item.difficulty}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <select
                      aria-label={`Status for ${item.word}`}
                      value={item.status}
                      onChange={(e) => markStatus(item.id, e.target.value as VocabStatus)}
                      className={`rounded-md border border-[#E4DCD0] bg-transparent px-2 py-1 text-xs font-medium dark:border-[#373D39] ${STATUS_TEXT_CLASS[item.status]}`}
                    >
                      <option value="new">New</option>
                      <option value="learning">Learning</option>
                      <option value="difficult">Difficult</option>
                      <option value="mastered">Mastered</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right align-top">
                    <button
                      type="button"
                      onClick={async () => {
                        const ws = await api.deleteVocab(item.id);
                        onUpdateWorkspace(ws);
                      }}
                      aria-label={`Delete ${item.word}`}
                      className="rounded p-1.5 text-[#757D78] hover:bg-[#FCECE8] hover:text-[#B83E29] dark:hover:bg-[#3A221D]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { WorkspacePayload } from '../shared/types';

interface GrammarViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

export function GrammarView({ workspace, onUpdateWorkspace }: GrammarViewProps) {
  const [langFilter, setLangFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string>(workspace.grammarTopics[0]?.id ?? '');
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<Record<string, { correct: boolean; explanation: string; selected: number }>>({});

  const languages = ['All', ...Array.from(new Set(workspace.grammarTopics.map((g) => g.language)))];
  const filtered = workspace.grammarTopics.filter((g) => langFilter === 'All' || g.language === langFilter);
  const activeTopic = filtered.find((g) => g.id === selectedId) ?? filtered[0] ?? null;
  const activeState = activeTopic
    ? workspace.grammarStates[activeTopic.id] ?? { bookmarked: false, note: '', practiceCorrect: 0, practiceTotal: 0 }
    : null;

  useEffect(() => {
    setNoteDraft(activeState?.note ?? '');
    setNoteSaved(false);
  }, [activeTopic?.id]);

  async function handleSaveNote() {
    if (!activeTopic) return;
    const ws = await api.saveGrammarNote(activeTopic.id, noteDraft);
    onUpdateWorkspace(ws);
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1800);
  }

  async function handleAnswer(practiceId: string, selectedIndex: number) {
    if (!activeTopic) return;
    const res = await api.submitGrammarPractice(activeTopic.id, practiceId, selectedIndex);
    setPracticeFeedback((prev) => ({
      ...prev,
      [practiceId]: { correct: res.correct, explanation: res.explanation, selected: selectedIndex },
    }));
    onUpdateWorkspace(res.workspace);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F2ECE3] p-1 w-fit dark:bg-[#232825]">
        {languages.map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => setLangFilter(lang)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              langFilter === lang
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Topic selector list */}
        <div className="space-y-2.5 lg:col-span-4">
          {filtered.map((topic) => {
            const st = workspace.grammarStates[topic.id];
            const isActive = activeTopic?.id === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                  isActive
                    ? 'border-[#E8644C] bg-white dark:border-[#E8644C] dark:bg-[#1E2220]'
                    : 'border-[#E4DCD0] bg-white hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                  <span>{topic.language} · {topic.level}</span>
                  {st?.bookmarked && <Bookmark className="h-3.5 w-3.5 fill-current text-[#E8644C]" />}
                </div>
                <p className="mt-1 font-display text-base font-semibold">{topic.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">{topic.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Active grammar guide */}
        <div className="space-y-6 rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-8 dark:border-[#2C322E] dark:bg-[#1E2220]">
          {activeTopic && activeState ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDE6DA] pb-4 dark:border-[#2C322E]">
                <div>
                  <p className="text-xs font-medium text-[#268D6D] dark:text-[#4BB894]">
                    {activeTopic.language} · {activeTopic.level}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">{activeTopic.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const ws = await api.toggleGrammarBookmark(activeTopic.id);
                    onUpdateWorkspace(ws);
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    activeState.bookmarked
                      ? 'border-[#E8644C] bg-[#FCECE8] text-[#B83E29] dark:bg-[#38231F] dark:text-[#F7A99A]'
                      : 'border-[#DCD3C6] hover:bg-[#F2ECE3] dark:border-[#3A403C]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {activeState.bookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>

              <p className="max-w-[68ch] text-sm leading-relaxed text-[#3F4742] dark:text-[#CED3CF]">
                {activeTopic.explanation}
              </p>

              {activeTopic.formula && (
                <div className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-4 py-3 font-mono text-xs text-[#1F2421] dark:border-[#303632] dark:bg-[#161917] dark:text-[#E7E3DC]">
                  {activeTopic.formula}
                </div>
              )}

              {/* Examples */}
              <div>
                <h3 className="text-base font-semibold">Examples</h3>
                <div className="mt-3 divide-y divide-[#EDE6DA] border-y border-[#EDE6DA] dark:divide-[#2C322E] dark:border-[#2C322E]">
                  {activeTopic.examples.map((ex) => (
                    <div key={ex.sentence} className="py-3">
                      <p className="font-display text-base font-medium">{ex.sentence}</p>
                      <p className="mt-0.5 text-sm text-[#58615C] dark:text-[#AEB5B0]">
                        {ex.translation} · <span className="font-mono text-xs text-[#268D6D] dark:text-[#4BB894]">Focus: {ex.highlight}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Common mistakes */}
              <div>
                <h3 className="text-base font-semibold">Common mistakes</h3>
                <div className="mt-3 space-y-3">
                  {activeTopic.commonMistakes.map((m) => (
                    <div key={m.wrong} className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] p-4 text-sm dark:border-[#303632] dark:bg-[#161917]">
                      <div className="flex flex-wrap gap-x-6 gap-y-1">
                        <span className="text-[#B83E29] dark:text-[#F59A89]">Avoid: {m.wrong}</span>
                        <span className="font-medium text-[#268D6D] dark:text-[#4BB894]">Use: {m.right}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#58615C] dark:text-[#98A09B]">{m.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick practice */}
              <div>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-base font-semibold">Quick check</h3>
                  {activeState.practiceTotal > 0 && (
                    <span className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
                      {activeState.practiceCorrect}/{activeState.practiceTotal} correct
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-4">
                  {activeTopic.practice.map((p) => {
                    const fb = practiceFeedback[p.id];
                    return (
                      <div key={p.id} className="rounded-lg border border-[#E4DCD0] p-4 dark:border-[#2C322E]">
                        <p className="text-sm font-medium">{p.prompt}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {p.options.map((opt, idx) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleAnswer(p.id, idx)}
                              className={`rounded-lg border px-3.5 py-1.5 text-sm transition-colors ${
                                fb?.selected === idx
                                  ? fb.correct
                                    ? 'border-[#268D6D] bg-[#E5F4EE] text-[#1A5945] dark:bg-[#1D3029] dark:text-[#A8DFCA]'
                                    : 'border-[#E8644C] bg-[#FCECE8] text-[#9D2E1A] dark:bg-[#3A221D] dark:text-[#F8B4A7]'
                                  : 'border-[#DCD3C6] hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:hover:bg-[#262B28]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {fb && (
                          <p className={`mt-2.5 flex items-start gap-1.5 text-xs ${fb.correct ? 'text-[#268D6D] dark:text-[#4BB894]' : 'text-[#B83E29] dark:text-[#F59A89]'}`}>
                            {fb.correct ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
                            <span>{fb.correct ? 'Correct. ' : 'Try again. '}{fb.explanation}</span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Personal grammar notes */}
              <div className="border-t border-[#EDE6DA] pt-5 dark:border-[#2C322E]">
                <label htmlFor="grammar-note" className="block text-sm font-semibold">
                  Personal notes
                </label>
                <textarea
                  id="grammar-note"
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Write your own examples or memory cues..."
                  className="mt-2 w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] p-3 text-sm focus:border-[#E8644C] focus:outline-none dark:border-[#303632] dark:bg-[#161917]"
                />
                <div className="mt-2 flex items-center justify-end gap-3">
                  {noteSaved && <span className="text-xs text-[#268D6D] dark:text-[#4BB894]">Saved locally</span>}
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="rounded-lg bg-[#1F2421] px-4 py-2 text-xs font-semibold text-white hover:bg-[#323A35] dark:bg-[#F2EFE9] dark:text-[#1F2421]"
                  >
                    Save note
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#58615C]">Select a grammar topic to explore.</p>
          )}
        </div>
      </div>
    </div>
  );
}

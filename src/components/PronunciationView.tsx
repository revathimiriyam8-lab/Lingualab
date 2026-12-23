import { useEffect, useRef, useState } from 'react';
import { Mic, Play, Square, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { WorkspacePayload } from '../shared/types';

interface PronunciationViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

export function PronunciationView({ workspace, onUpdateWorkspace }: PronunciationViewProps) {
  const [selectedId, setSelectedId] = useState(workspace.pronunciationCards[0]?.id ?? '');
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [supported] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      typeof navigator.mediaDevices?.getUserMedia === 'function' &&
      typeof window.MediaRecorder !== 'undefined'
  );

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const playbackRef = useRef<HTMLAudioElement | null>(null);

  const active =
    workspace.pronunciationCards.find((p) => p.id === selectedId) ?? workspace.pronunciationCards[0];

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [recordedUrl]);

  async function startRecording() {
    setMicError(null);
    if (!supported) {
      setMicError('Voice recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setMicError('Microphone access was blocked or unavailable. You can still practice with the phonetic and syllable guide.');
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  async function logPractice() {
    if (!active) return;
    const ws = await api.logStudy({
      minutes: 5,
      language: active.language,
      category: 'pronunciation',
      detail: `Practiced pronunciation: ${active.word}`,
    });
    onUpdateWorkspace(ws);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2.5 lg:col-span-4">
        {workspace.pronunciationCards.map((card) => {
          const isActive = active?.id === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedId(card.id)}
              className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                isActive
                  ? 'border-[#E8644C] bg-white dark:border-[#E8644C] dark:bg-[#1E2220]'
                  : 'border-[#E4DCD0] bg-white hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220]'
              }`}
            >
              <p className="text-xs text-[#58615C] dark:text-[#98A09B]">
                {card.language} · {card.level}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="font-display text-lg font-semibold">{card.word}</p>
                <p className="font-mono text-xs text-[#268D6D] dark:text-[#4BB894]">{card.ipa}</p>
              </div>
              <p className="mt-0.5 text-xs text-[#58615C] dark:text-[#AEB5B0]">{card.translation}</p>
            </button>
          );
        })}
      </div>

      <div className="space-y-6 rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-8 dark:border-[#2C322E] dark:bg-[#1E2220]">
        {active && (
          <>
            <div className="border-b border-[#EDE6DA] pb-5 dark:border-[#2C322E]">
              <p className="text-xs font-medium text-[#268D6D] dark:text-[#4BB894]">
                {active.language} · Focus sound: {active.focusSound}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-4">
                <h2 className="font-display text-4xl font-bold tracking-tight">{active.word}</h2>
                <span className="font-mono text-lg text-[#58615C] dark:text-[#AEB5B0]">{active.ipa}</span>
              </div>
              <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">{active.translation}</p>
            </div>

            {/* Syllable Stress Visualizer */}
            <div>
              <h3 className="text-sm font-semibold">Syllable rhythm & stress</h3>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {active.syllables.map((syl, idx) => {
                  const stressed = idx === active.stressedIndex;
                  return (
                    <div
                      key={`${syl}-${idx}`}
                      className={`rounded-lg border px-4 py-2.5 font-mono text-base ${
                        stressed
                          ? 'border-[#E8644C] bg-[#FCECE8] font-bold text-[#A5311E] dark:bg-[#38231F] dark:text-[#F8B4A7]'
                          : 'border-[#E4DCD0] bg-[#FAF7F2] text-[#4C544F] dark:border-[#303632] dark:bg-[#161917] dark:text-[#C5CBC7]'
                      }`}
                    >
                      {syl}
                      {stressed && <span className="ml-2 text-xs font-sans font-medium">(stress)</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tips */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] p-4 dark:border-[#303632] dark:bg-[#161917]">
                <h4 className="text-sm font-semibold text-[#268D6D] dark:text-[#4BB894]">Articulation tip</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4C544F] dark:text-[#C9CECA]">{active.mouthTip}</p>
              </div>
              <div className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] p-4 dark:border-[#303632] dark:bg-[#161917]">
                <h4 className="text-sm font-semibold text-[#B9771E] dark:text-[#E5B060]">Watch out for</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4C544F] dark:text-[#C9CECA]">{active.commonPitfall}</p>
              </div>
            </div>

            {/* Practice Phrase */}
            <div className="border-t border-[#EDE6DA] pt-5 dark:border-[#2C322E]">
              <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">Practice phrase</p>
              <p className="mt-1 font-display text-xl font-semibold">{active.practicePhrase}</p>
              <p className="mt-0.5 text-sm text-[#58615C] dark:text-[#AEB5B0]">{active.phraseTranslation}</p>
            </div>

            {/* Local Voice Recorder */}
            <div className="rounded-xl border border-[#E4DCD0] bg-[#FAF7F2] p-5 dark:border-[#303632] dark:bg-[#161917]">
              <h3 className="text-sm font-semibold">Self-listening voice recorder</h3>
              <p className="mt-1 text-xs text-[#58615C] dark:text-[#98A09B]">
                Audio stays purely inside your browser memory for immediate self-comparison. No automated speech scoring or external upload is performed.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {!recording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]"
                  >
                    <Mic className="h-4 w-4" />
                    Record voice
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1F2421] px-4 py-2 text-sm font-semibold text-white dark:bg-[#F2EFE9] dark:text-[#1F2421]"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    Stop recording
                  </button>
                )}

                {recordedUrl && !recording && (
                  <>
                    <button
                      type="button"
                      onClick={() => playbackRef.current?.play()}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#268D6D] px-3.5 py-2 text-sm font-medium text-[#268D6D] hover:bg-[#E5F4EE] dark:text-[#4BB894]"
                    >
                      <Play className="h-4 w-4" />
                      Play recording
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(recordedUrl);
                        setRecordedUrl(null);
                      }}
                      aria-label="Discard recording"
                      className="rounded-lg border border-[#DCD3C6] p-2 text-[#58615C] hover:bg-[#FCECE8] hover:text-[#B83E29] dark:border-[#3A403C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={logPractice}
                  className="ml-auto whitespace-nowrap rounded-lg border border-[#DCD3C6] px-3.5 py-2 text-xs font-medium hover:bg-[#F2ECE3] dark:border-[#3A403C]"
                >
                  Log 5 min practice
                </button>
              </div>

              {recordedUrl && (
                <audio ref={playbackRef} src={recordedUrl} controls className="mt-4 w-full" />
              )}

              {micError && (
                <p className="mt-3 text-xs text-[#B83E29] dark:text-[#F59A89]">{micError}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

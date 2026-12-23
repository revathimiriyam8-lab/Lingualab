import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Pause, Play, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { WorkspacePayload } from '../shared/types';
import { STUDIO_IMAGES } from './CourseArtwork';

interface ListeningViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

export function ListeningView({ workspace, onUpdateWorkspace }: ListeningViewProps) {
  const [selectedId, setSelectedId] = useState(workspace.listeningLessons[0]?.id ?? '');
  const [showTranscript, setShowTranscript] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{
    correctCount: number;
    totalQuestions: number;
    scorePercent: number;
    results: { questionId: string; correct: boolean; correctIndex: number; explanation: string }[];
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const active = workspace.listeningLessons.find((l) => l.id === selectedId) ?? workspace.listeningLessons[0];

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setAnswers({});
    setResult(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
      audioRef.current.playbackRate = playbackRate;
    }
  }, [active?.id]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  }

  function handleReplay() {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentTime(0);
    el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }

  async function handleSubmit() {
    if (!active) return;
    const res = await api.submitListening(active.id, answers);
    setResult({
      correctCount: res.correctCount,
      totalQuestions: res.totalQuestions,
      scorePercent: res.scorePercent,
      results: res.results,
    });
    onUpdateWorkspace(res.workspace);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Track selector */}
      <div className="space-y-3 lg:col-span-4">
        <div className="overflow-hidden rounded-xl border border-[#E4DCD0] dark:border-[#2C322E]">
          <img
            src={STUDIO_IMAGES.listening}
            alt="Headphones and study notebook"
            referrerPolicy="no-referrer"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
        {workspace.listeningLessons.map((lesson) => {
          const isActive = active?.id === lesson.id;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => setSelectedId(lesson.id)}
              className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                isActive
                  ? 'border-[#E8644C] bg-white dark:border-[#E8644C] dark:bg-[#1E2220]'
                  : 'border-[#E4DCD0] bg-white hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220]'
              }`}
            >
              <p className="text-xs text-[#58615C] dark:text-[#98A09B]">
                {lesson.language} · {lesson.level} · {lesson.durationSeconds}s
              </p>
              <p className="mt-1 font-display text-base font-semibold">{lesson.title}</p>
            </button>
          );
        })}
      </div>

      {/* Player + transcript + questions */}
      <div className="space-y-6 rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-8 dark:border-[#2C322E] dark:bg-[#1E2220]">
        {active && (
          <>
            <div>
              <p className="text-xs font-medium text-[#268D6D] dark:text-[#4BB894]">
                {active.language} · {active.level} · Local audio file
              </p>
              <h2 className="mt-1 text-2xl font-bold">{active.title}</h2>
              <p className="mt-1.5 text-sm text-[#58615C] dark:text-[#AEB5B0]">{active.scenario}</p>
            </div>

            {/* Real HTML5 Local Audio Player */}
            <div className="rounded-xl border border-[#E4DCD0] bg-[#FAF7F2] p-5 dark:border-[#303632] dark:bg-[#161917]">
              <audio
                ref={audioRef}
                src={active.audioFile}
                preload="metadata"
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || active.durationSeconds)}
                onEnded={() => setIsPlaying(false)}
              />
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8644C] text-white transition-colors hover:bg-[#CF523C]"
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay from start"
                  className="rounded-lg border border-[#DCD3C6] p-2.5 text-[#58615C] hover:bg-white dark:border-[#3A403C] dark:text-[#AEB5B0]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <div className="min-w-[160px] flex-1">
                  <input
                    type="range"
                    aria-label="Seek audio position"
                    min={0}
                    max={duration || active.durationSeconds || 1}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setCurrentTime(next);
                      if (audioRef.current) audioRef.current.currentTime = next;
                    }}
                    className="audio-scrubber w-full cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
                    <span>{currentTime.toFixed(1)}s</span>
                    <span>{(duration || active.durationSeconds).toFixed(1)}s</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#F2ECE3] p-1 dark:bg-[#232825]">
                  {[0.75, 1, 1.25].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`rounded px-2 py-1 font-mono text-xs tabular-nums transition-colors ${
                        playbackRate === rate
                          ? 'bg-white font-semibold text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                          : 'text-[#58615C] dark:text-[#AEB5B0]'
                      }`}
                    >
                      {rate}×
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-xs text-[#58615C] dark:text-[#98A09B]">{active.audioNote}</p>
            </div>

            {/* Transcript */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">Transcript</h3>
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#268D6D] hover:underline dark:text-[#4BB894]"
                >
                  {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showTranscript ? 'Hide text' : 'Show text'}
                </button>
              </div>
              {showTranscript && (
                <div className="mt-3 divide-y divide-[#EDE6DA] border-y border-[#EDE6DA] dark:divide-[#2C322E] dark:border-[#2C322E]">
                  {active.transcript.map((line, i) => (
                    <div key={`${line.speaker}-${i}`} className="py-3.5">
                      <p className="text-xs font-semibold text-[#E8644C]">{line.speaker}</p>
                      <p className="mt-1 font-display text-lg font-medium">{line.text}</p>
                      {line.romanization && (
                        <p className="mt-0.5 font-mono text-xs text-[#58615C] dark:text-[#98A09B]">{line.romanization}</p>
                      )}
                      <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">{line.translation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comprehension Questions */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold">Comprehension check</h3>
              {active.questions.map((q) => {
                const graded = result?.results.find((r) => r.questionId === q.id);
                return (
                  <div key={q.id} className="rounded-lg border border-[#E4DCD0] p-4 dark:border-[#2C322E]">
                    <p className="text-sm font-medium">{q.question}</p>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, idx) => (
                        <label
                          key={opt}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                            answers[q.id] === idx
                              ? 'border-[#E8644C] bg-[#FCECE8] dark:bg-[#38231F]'
                              : 'border-[#E4DCD0] hover:bg-[#FAF7F2] dark:border-[#303632] dark:hover:bg-[#242926]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === idx}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className="accent-[#E8644C]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {graded && (
                      <p className={`mt-2.5 flex items-start gap-1.5 text-xs ${graded.correct ? 'text-[#268D6D] dark:text-[#4BB894]' : 'text-[#B83E29] dark:text-[#F59A89]'}`}>
                        {graded.correct ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
                        <span>{graded.correct ? 'Correct. ' : 'Review: '}{graded.explanation}</span>
                      </p>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-4">
                {result ? (
                  <p className="font-mono text-sm font-semibold tabular-nums text-[#268D6D] dark:text-[#4BB894]">
                    Score: {result.correctCount}/{result.totalQuestions} ({result.scorePercent}%)
                  </p>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  disabled={Object.keys(answers).length < active.questions.length}
                  onClick={handleSubmit}
                  className="rounded-lg bg-[#E8644C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CF523C] disabled:opacity-50"
                >
                  Check answers
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

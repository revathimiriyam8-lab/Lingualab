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

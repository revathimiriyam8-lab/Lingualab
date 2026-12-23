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

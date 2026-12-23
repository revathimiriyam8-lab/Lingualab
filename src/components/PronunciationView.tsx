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

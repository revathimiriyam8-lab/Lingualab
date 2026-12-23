import { ArrowRight, BookOpen, Headphones, Mic, PenTool } from 'lucide-react';
import type { PublicCatalog } from '../shared/types';
import { CourseArtwork, STUDIO_IMAGES } from './CourseArtwork';

interface LandingPageProps {
  catalog: PublicCatalog | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const STUDIO_MODULES = [
  {
    number: '01',
    title: 'Vocabulary & Flashcard Studio',
    description:
      'Organize custom words by topic, part of speech, and difficulty. Flip cards actively and sort entries into learning, mastered, or difficult queues.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'Grammar & Interactive Drills',
    description:
      'Study concise rules alongside common-mistake comparisons, then test recall with multiple-choice, fill-in-the-blank, word ordering, matching, and translation exercises.',
    icon: PenTool,
  },
  {
    number: '03',
    title: 'Offline Listening Cadence',
    description:
      'Play local audio rhythm tracks bundled inside the studio with adjustable speed, paired transcripts, and server-scored comprehension checks.',
    icon: Headphones,
  },
  {
    number: '04',
    title: 'Self-Guided Pronunciation',
    description:
      'Inspect IPA guides, syllable stress patterns, and tongue-placement notes. Record your own voice locally in the browser and play it back right away.',
    icon: Mic,
  },
];

export function LandingPage({ catalog, onOpenAuth }: LandingPageProps) {
  const courses = catalog?.courses ?? [];
  const counts = catalog?.counts;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F2421] dark:bg-[#161917] dark:text-[#F2EFE9]">
      {/* Strict 3-zone top bar contract */}
      <header className="sticky top-0 z-30 border-b border-[#E4DCD0] bg-[#FAF7F2]/95 backdrop-blur-sm dark:border-[#2B312D] dark:bg-[#161917]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-display text-xl font-bold tracking-tight text-[#1F2421] dark:text-[#F2EFE9]"
          >
            LinguaLab
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#58615C] md:flex dark:text-[#AEB5B0]">
            <a href="#languages" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1F2421] dark:hover:text-white">
              Languages
            </a>

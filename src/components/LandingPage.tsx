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
            <a href="#modules" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1F2421] dark:hover:text-white">
              Modules
            </a>
            <a href="#practice" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1F2421] dark:hover:text-white">
              Practice
            </a>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1F2421] dark:hover:text-white"
            >
              Log In
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#CF523C]"
          >
            Get Started
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="mx-auto max-w-6xl px-6 pb-14 pt-12 lg:pb-20 lg:pt-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#268D6D] dark:text-[#4BB894]">
                Self-paced language studio · Local & private
              </p>
              <h1 className="mt-4 max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Steady fluency across six living languages.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#58615C] dark:text-[#B6BCB8]">
                LinguaLab brings structured lessons, flashcards, grammar notes, interactive drills, local listening audio, and voice practice together—with zero external accounts or API keys required.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#E8644C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#CF523C]"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="whitespace-nowrap rounded-lg border border-[#D4CBBF] px-5 py-3 text-sm font-semibold text-[#1F2421] transition-colors hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:text-[#F2EFE9] dark:hover:bg-[#252A27]"
                >
                  Log In
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">

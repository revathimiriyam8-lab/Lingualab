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
              <div className="relative h-full min-h-[290px] overflow-hidden rounded-2xl border border-[#E4DCD0] bg-[#F2ECE3] dark:border-[#2E3430] dark:bg-[#232724]">
                <img
                  src={STUDIO_IMAGES.hero}
                  alt="Warm sunlit study desk with an open notebook, coral mug, and sage eucalyptus"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2421]/80 via-[#1F2421]/30 to-transparent p-6 text-white">
                  <p className="text-sm font-medium text-white/90">Today’s quiet practice routine</p>
                  <p className="mt-1 font-display text-xl font-semibold">
                    Read · Listen · Drill · Reflect
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width quiet KPI strip below hero */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#E4DCD0] py-7 sm:grid-cols-4 dark:border-[#2B312D]">
            <div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F2421] dark:text-[#F2EFE9]">
                {counts?.languages ?? 6}
              </p>
              <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">Language courses</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F2421] dark:text-[#F2EFE9]">
                {counts?.lessons ?? 12}+
              </p>
              <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">Structured lessons</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#1F2421] dark:text-[#F2EFE9]">
                6
              </p>
              <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">Interactive exercise types</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#268D6D] dark:text-[#4BB894]">
                100%
              </p>
              <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">Local JSON persistence</p>
            </div>
          </div>
        </section>

        {/* Languages Section */}
        <section id="languages" className="mx-auto max-w-6xl px-6 py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Language library</h2>
              <p className="mt-2 max-w-xl text-base text-[#58615C] dark:text-[#AEB5B0]">
                Start with curated tracks for Spanish, French, Japanese, German, Hindi, or English—or build your own custom course.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="whitespace-nowrap self-start text-sm font-semibold text-[#E8644C] hover:underline sm:self-auto"
            >
              Enroll inside workspace
            </button>
          </div>

          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <article
                key={course.id}
                className="group overflow-hidden rounded-xl border border-[#E4DCD0] bg-white transition-colors hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220] dark:hover:border-[#414944]"
              >
                <CourseArtwork course={course} className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#58615C] dark:text-[#AEB5B0]">
                    <span>{course.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{course.estimatedHours}h</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">{course.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">
                    {course.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Modules Section */}
        <section id="modules" className="border-y border-[#E4DCD0] bg-[#F2ECE3]/65 py-16 dark:border-[#2B312D] dark:bg-[#1A1E1C]">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Everything inside one calm studio</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {STUDIO_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div key={mod.number} className="flex gap-5 border-t border-[#DCD3C6] pt-6 dark:border-[#303632]">
                    <div className="shrink-0 text-[#268D6D] dark:text-[#4BB894]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">
                        <span className="mr-2 font-mono text-sm font-medium text-[#58615C] dark:text-[#98A09B]">
                          {mod.number}.
                        </span>
                        {mod.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">
                        {mod.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Practice Spotlight */}
        <section id="practice" className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden rounded-2xl border border-[#E4DCD0] bg-[#F2ECE3] dark:border-[#2C322E] dark:bg-[#232724]">
                <img
                  src={STUDIO_IMAGES.listening}
                  alt="Matte charcoal headphones beside an open cream journal and brass pen"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-[#E8644C]">Vocabulary preview</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Built around active recall, not guesswork.
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">
                Every word pairs pronunciation stress, real example sentences, and personal mastery tracking so your daily review queue stays focused on what matters most.
              </p>

              <div className="mt-7 divide-y divide-[#E4DCD0] border-y border-[#E4DCD0] dark:divide-[#2C322E] dark:border-[#2C322E]">
                {(catalog?.sampleWords ?? []).map((item) => (
                  <div key={item.word} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-lg font-semibold">{item.word}</span>
                      <span className="font-mono text-xs text-[#58615C] dark:text-[#98A09B]">{item.phonetic}</span>
                    </div>
                    <div className="flex items-baseline gap-2 text-sm text-[#58615C] dark:text-[#AEB5B0]">
                      <span>{item.translation}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#268D6D] dark:text-[#4BB894]">{item.language}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E4DCD0] bg-[#FAF7F2] py-8 dark:border-[#2B312D] dark:bg-[#161917]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-[#58615C] sm:flex-row dark:text-[#98A09B]">
          <p className="font-display font-semibold text-[#1F2421] dark:text-[#F2EFE9]">LinguaLab</p>
          <p>Self-paced language learning studio · Saved locally with JSON storage</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => onOpenAuth('login')} className="hover:text-[#1F2421] dark:hover:text-white">
              Log In
            </button>
            <button type="button" onClick={() => onOpenAuth('register')} className="font-medium text-[#E8644C] hover:underline">
              Get Started
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

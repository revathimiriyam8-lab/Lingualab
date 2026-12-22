import { useState } from 'react';
import type { Course } from '../shared/types';

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_lingualab_studio_1797833807621.jpg',
  listening: '/src/assets/images/module_listening_studio_1797833810785.jpg',
  spanish: '/src/assets/images/course_spanish_madrid_1797833810853.jpg',
  french: '/src/assets/images/course_french_paris_1797833811414.jpg',
  japanese: '/src/assets/images/course_japanese_kyoto_1797833812106.jpg',
};

const PHOTO_MAP: Partial<Record<Course['imageKey'], string>> = {
  spanish: STUDIO_IMAGES.spanish,
  french: STUDIO_IMAGES.french,
  japanese: STUDIO_IMAGES.japanese,
};

interface CourseArtworkProps {
  course: Course;
  className?: string;
}

export function CourseArtwork({ course, className = 'aspect-[4/3] w-full' }: CourseArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = PHOTO_MAP[course.imageKey];

  if (photoSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F2ECE3] dark:bg-[#232724] ${className}`}>
        <img
          src={photoSrc}
          alt={`${course.language} study atmosphere`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <span className="absolute bottom-3 left-4 font-display text-lg font-semibold text-white tracking-tight">
          {course.nativeTitle}
        </span>
      </div>
    );
  }

  // Intentional bespoke editorial SVG/CSS typographic plates for German, Hindi, English, and custom courses
  const paletteMap: Record<Course['imageKey'], { bg: string; ink: string; accent: string; glyph: string }> = {
    german: { bg: '#252B28', ink: '#FAF7F2', accent: '#E8644C', glyph: 'Aa' },
    hindi: { bg: '#F4E5D2', ink: '#1F2421', accent: '#B9771E', glyph: 'अ' },
    english: { bg: '#E7F1EC', ink: '#1F2421', accent: '#268D6D', glyph: '&' },
    custom: { bg: '#FCECE8', ink: '#1F2421', accent: '#E8644C', glyph: course.languageCode.slice(0, 2) },
    spanish: { bg: '#FCECE8', ink: '#1F2421', accent: '#E8644C', glyph: 'ñ' },
    french: { bg: '#E7F1EC', ink: '#1F2421', accent: '#268D6D', glyph: 'é' },
    japanese: { bg: '#252B28', ink: '#FAF7F2', accent: '#268D6D', glyph: '語' },
  };
  const pal = paletteMap[course.imageKey];

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${className}`}
      style={{ backgroundColor: pal.bg, color: pal.ink }}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-44 w-44 opacity-20"
        viewBox="0 0 180 180"
        fill="none"
      >
        <circle cx="90" cy="90" r="68" stroke={pal.accent} strokeWidth="2" />
        <circle cx="90" cy="90" r="44" stroke={pal.accent} strokeWidth="1.5" strokeDasharray="6 6" />
        <line x1="20" y1="90" x2="160" y2="90" stroke={pal.accent} strokeWidth="1" />
        <line x1="90" y1="20" x2="90" y2="160" stroke={pal.accent} strokeWidth="1" />
      </svg>
      <span className="font-mono text-xs tracking-wide opacity-75">{course.languageCode}</span>
      <div className="relative z-10 flex items-end justify-between gap-3">
        <span className="font-display text-lg font-semibold leading-tight">{course.nativeTitle}</span>
        <span
          className="font-display text-5xl font-bold leading-none select-none"
          style={{ color: pal.accent }}
        >
          {pal.glyph}
        </span>
      </div>
    </div>
  );
}

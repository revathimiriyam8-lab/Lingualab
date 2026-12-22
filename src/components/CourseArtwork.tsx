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

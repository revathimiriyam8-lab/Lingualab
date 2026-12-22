import { useState, type FormEvent } from 'react';
import { ArrowLeft, Bookmark, Check, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { CourseLevel, LessonType, WorkspacePayload } from '../shared/types';
import { CourseArtwork } from './CourseArtwork';

interface CoursesViewProps {
  workspace: WorkspacePayload;
  selectedCourseId: string | null;
  onSelectCourse: (id: string | null) => void;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

const LEVELS: ('All' | CourseLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const LESSON_TYPES: LessonType[] = ['vocabulary', 'grammar', 'reading', 'writing', 'listening'];

export function CoursesView({ workspace, selectedCourseId, onSelectCourse, onUpdateWorkspace }: CoursesViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | CourseLevel>('All');
  const [onlyEnrolled, setOnlyEnrolled] = useState(false);
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [showNewLesson, setShowNewLesson] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New course form
  const [cLang, setCLang] = useState('');
  const [cTitle, setCTitle] = useState('');
  const [cNative, setCNative] = useState('');
  const [cLevel, setCLevel] = useState<CourseLevel>('Beginner');
  const [cHours, setCHours] = useState(12);
  const [cDesc, setCDesc] = useState('');
  const [cObj, setCObj] = useState('');

  // New lesson form
  const [lTitle, setLTitle] = useState('');
  const [lUnit, setLUnit] = useState('Unit 2 · Practice Notes');
  const [lType, setLType] = useState<LessonType>('vocabulary');
  const [lMins, setLMins] = useState(12);
  const [lSummary, setLSummary] = useState('');
  const [lBody, setLBody] = useState('');
  const [lExample, setLExample] = useState('');
  const [lTranslation, setLTranslation] = useState('');

  const selectedCourse = selectedCourseId
    ? workspace.courses.find((c) => c.id === selectedCourseId) ?? null
    : null;

  async function handleCreateCourse(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const ws = await api.createCourse({
        language: cLang.trim(),
        title: cTitle.trim(),
        nativeTitle: cNative.trim() || cTitle.trim(),
        level: cLevel,
        description: cDesc.trim(),
        estimatedHours: cHours,
        objectives: cObj.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      onUpdateWorkspace(ws);
      setShowNewCourse(false);
      setCLang(''); setCTitle(''); setCNative(''); setCDesc(''); setCObj('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create course.');
    }
  }

  async function handleCreateLesson(e: FormEvent) {
    e.preventDefault();
    if (!selectedCourse) return;
    setError(null);
    try {
      const ws = await api.createLesson(selectedCourse.id, {
        title: lTitle.trim(),
        unitTitle: lUnit.trim(),
        type: lType,
        durationMinutes: lMins,
        summary: lSummary.trim(),
        body: lBody.trim(),
        example: lExample.trim(),
        translation: lTranslation.trim(),
      });
      onUpdateWorkspace(ws);
      setShowNewLesson(false);
      setLTitle(''); setLSummary(''); setLBody(''); setLExample(''); setLTranslation('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add lesson.');
    }
  }

  if (selectedCourse) {
    const courseLessons = workspace.lessons.filter((l) => l.courseId === selectedCourse.id);
    const activeLesson = courseLessons.find((l) => l.id === activeLessonId) ?? courseLessons[0] ?? null;
    const isEnrolled = workspace.enrolledCourseIds.includes(selectedCourse.id);

    // Group by unitTitle
    const unitsMap = new Map<string, typeof courseLessons>();
    for (const les of courseLessons) {
      const list = unitsMap.get(les.unitTitle) ?? [];
      list.push(les);
      unitsMap.set(les.unitTitle, list);
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              onSelectCourse(null);
              setActiveLessonId(null);
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0] dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Language Library
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={async () => {
                const ws = await api.toggleEnroll(selectedCourse.id);
                onUpdateWorkspace(ws);
              }}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                isEnrolled
                  ? 'border border-[#268D6D] text-[#268D6D] hover:bg-[#E5F4EE] dark:text-[#4BB894] dark:hover:bg-[#1E312A]'
                  : 'bg-[#E8644C] text-white hover:bg-[#CF523C]'
              }`}

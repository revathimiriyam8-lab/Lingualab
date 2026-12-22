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

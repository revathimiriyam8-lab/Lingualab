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
            >
              {isEnrolled ? 'Enrolled' : 'Enroll in course'}
            </button>
            <button
              type="button"
              onClick={() => setShowNewLesson((prev) => !prev)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DCD3C6] px-3.5 py-2 text-sm font-medium hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:hover:bg-[#262B28]"
            >
              <Plus className="h-4 w-4" />
              Add lesson
            </button>
            {selectedCourse.isCustom && (
              <button
                type="button"
                onClick={async () => {
                  const ws = await api.deleteCourse(selectedCourse.id);
                  onUpdateWorkspace(ws);
                  onSelectCourse(null);
                }}
                aria-label="Delete custom course"
                className="rounded-lg border border-[#E4DCD0] p-2 text-[#B83E29] hover:bg-[#FCECE8] dark:border-[#3A403C] dark:hover:bg-[#3A221D]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Course overview strip */}
        <div className="grid overflow-hidden rounded-xl border border-[#E4DCD0] bg-white md:grid-cols-12 dark:border-[#2C322E] dark:bg-[#1E2220]">
          <div className="md:col-span-4">
            <CourseArtwork course={selectedCourse} className="h-full min-h-[180px] w-full" />
          </div>
          <div className="p-6 md:col-span-8">
            <p className="text-xs font-medium text-[#58615C] dark:text-[#98A09B]">
              {selectedCourse.language} · {selectedCourse.level} · {selectedCourse.estimatedHours} hours
            </p>
            <h2 className="mt-1 text-2xl font-bold">{selectedCourse.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">
              {selectedCourse.description}
            </p>
            <ul className="mt-4 space-y-1 text-sm text-[#3F4742] dark:text-[#CED3CF]">
              {selectedCourse.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#268D6D]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {showNewLesson && (
          <form
            onSubmit={handleCreateLesson}
            className="space-y-4 rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]"
          >
            <h3 className="text-lg font-semibold">Add custom lesson</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                required
                value={lTitle}
                onChange={(e) => setLTitle(e.target.value)}
                placeholder="Lesson title"
                className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
              />
              <input
                value={lUnit}
                onChange={(e) => setLUnit(e.target.value)}
                placeholder="Unit name"
                className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
              />
              <div className="flex gap-2">
                <select
                  value={lType}
                  onChange={(e) => setLType(e.target.value as LessonType)}
                  className="flex-1 rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
                >
                  {LESSON_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={lMins}
                  onChange={(e) => setLMins(Number(e.target.value))}
                  className="w-20 rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 font-mono text-sm tabular-nums dark:border-[#373D39] dark:bg-[#161917]"
                />
              </div>
            </div>
            <input
              required
              value={lSummary}
              onChange={(e) => setLSummary(e.target.value)}
              placeholder="Short lesson summary"
              className="w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <textarea
              required
              rows={3}
              value={lBody}
              onChange={(e) => setLBody(e.target.value)}
              placeholder="Main explanation or dialogue notes"
              className="w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                value={lExample}
                onChange={(e) => setLExample(e.target.value)}
                placeholder="Example sentence (optional)"
                className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
              />
              <input
                value={lTranslation}
                onChange={(e) => setLTranslation(e.target.value)}
                placeholder="Translation (optional)"
                className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
              />
            </div>
            {error && <p className="text-sm text-[#B83E29]">{error}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewLesson(false)}
                className="rounded-lg border border-[#DCD3C6] px-4 py-2 text-sm dark:border-[#3A403C]"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]">
                Save lesson
              </button>
            </div>
          </form>
        )}

        {/* Two-zone lesson path + reader */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            {Array.from(unitsMap.entries()).map(([unitTitle, items]) => (
              <div key={unitTitle} className="rounded-xl border border-[#E4DCD0] bg-white p-4 dark:border-[#2C322E] dark:bg-[#1E2220]">
                <p className="text-xs font-semibold text-[#58615C] dark:text-[#98A09B]">{unitTitle}</p>
                <ul className="mt-2.5 space-y-1.5">
                  {items.map((les) => {
                    const done = workspace.completedLessonIds.includes(les.id);
                    const bookmarked = workspace.bookmarkedLessonIds.includes(les.id);
                    const isActive = activeLesson?.id === les.id;
                    return (
                      <li key={les.id}>
                        <button
                          type="button"
                          onClick={() => setActiveLessonId(les.id)}
                          className={`flex w-full items-start justify-between gap-2 rounded-lg p-2.5 text-left text-sm transition-colors ${
                            isActive
                              ? 'bg-[#FCECE8] text-[#9E3522] dark:bg-[#38231F] dark:text-[#F7A99A]'
                              : 'hover:bg-[#F2ECE3] dark:hover:bg-[#262B28]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-medium leading-snug">{les.title}</p>
                            <p className="mt-0.5 text-xs opacity-75">
                              {les.type} · {les.durationMinutes} min
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1 pt-0.5">
                            {bookmarked && <Bookmark className="h-3.5 w-3.5 fill-current text-[#E8644C]" />}
                            {done && <CheckCircle2 className="h-4 w-4 text-[#268D6D]" />}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {courseLessons.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#D4CBBF] p-6 text-sm text-[#58615C] dark:border-[#3A403C] dark:text-[#AEB5B0]">
                No lessons yet. Click “Add lesson” above to author the first unit.
              </div>
            )}
          </div>

          <article className="rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-8 dark:border-[#2C322E] dark:bg-[#1E2220]">
            {activeLesson ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDE6DA] pb-5 dark:border-[#2C322E]">
                  <div>
                    <p className="text-xs font-medium text-[#268D6D] dark:text-[#4BB894]">
                      {activeLesson.unitTitle} · {activeLesson.type} · {activeLesson.durationMinutes} min
                    </p>
                    <h3 className="mt-1 text-2xl font-bold">{activeLesson.title}</h3>
                    <p className="mt-2 text-sm text-[#58615C] dark:text-[#AEB5B0]">{activeLesson.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const ws = await api.toggleLessonBookmark(activeLesson.id);
                        onUpdateWorkspace(ws);
                      }}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        workspace.bookmarkedLessonIds.includes(activeLesson.id)
                          ? 'border-[#E8644C] bg-[#FCECE8] text-[#B83E29] dark:bg-[#38231F] dark:text-[#F7A99A]'
                          : 'border-[#DCD3C6] hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:hover:bg-[#262B28]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {workspace.bookmarkedLessonIds.includes(activeLesson.id) ? 'Saved' : 'Bookmark'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ws = await api.toggleLessonComplete(activeLesson.id);
                        onUpdateWorkspace(ws);
                      }}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                        workspace.completedLessonIds.includes(activeLesson.id)
                          ? 'bg-[#268D6D] text-white hover:bg-[#1E7358]'
                          : 'bg-[#E8644C] text-white hover:bg-[#CF523C]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {workspace.completedLessonIds.includes(activeLesson.id) ? 'Completed' : 'Mark complete'}
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold">Objectives</h4>
                    <ul className="mt-2 space-y-1 text-sm text-[#4C544F] dark:text-[#C9CECA]">
                      {activeLesson.objectives.map((o) => (
                        <li key={o} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#268D6D]" aria-hidden="true" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeLesson.sections.map((sec) => (
                    <section key={sec.heading} className="space-y-2.5 border-t border-[#EDE6DA] pt-5 dark:border-[#2C322E]">
                      <h4 className="text-lg font-semibold">{sec.heading}</h4>
                      <p className="max-w-[68ch] text-sm leading-relaxed text-[#4C544F] dark:text-[#C9CECA]">
                        {sec.body}
                      </p>
                      {sec.example && (
                        <div className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] p-4 dark:border-[#303632] dark:bg-[#161917]">
                          <p className="font-display text-base font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                            {sec.example}
                          </p>
                          {sec.translation && (
                            <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">{sec.translation}</p>
                          )}
                        </div>
                      )}
                    </section>
                  ))}

                  <div className="rounded-lg bg-[#E5F4EE] p-4 text-sm text-[#1A5945] dark:bg-[#1D3029] dark:text-[#A8DFCA]">
                    <span className="font-semibold">Key takeaway: </span>
                    {activeLesson.keyTakeaway}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#58615C] dark:text-[#AEB5B0]">Select a lesson from the path to start reading.</p>
            )}
          </article>
        </div>
      </div>
    );
  }

  const filtered = workspace.courses.filter((c) => {
    if (levelFilter !== 'All' && c.level !== levelFilter) return false;
    if (onlyEnrolled && !workspace.enrolledCourseIds.includes(c.id)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#F2ECE3] p-1 dark:bg-[#232825]">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  levelFilter === lvl
                    ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                    : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOnlyEnrolled((v) => !v)}
            className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyEnrolled
                ? 'border-[#268D6D] bg-[#E5F4EE] text-[#1D6B52] dark:bg-[#1D3029] dark:text-[#A8DFCA]'
                : 'border-[#DCD3C6] text-[#58615C] hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:text-[#AEB5B0]'
            }`}
          >
            Enrolled only
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowNewCourse((v) => !v)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]"
        >
          <Plus className="h-4 w-4" />
          New course
        </button>
      </div>

      {showNewCourse && (
        <form
          onSubmit={handleCreateCourse}
          className="space-y-4 rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]"
        >
          <h3 className="text-lg font-semibold">Create custom language course</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              required
              value={cLang}
              onChange={(e) => setCLang(e.target.value)}
              placeholder="Language (e.g., Italian)"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="Course title"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <input
              value={cNative}
              onChange={(e) => setCNative(e.target.value)}
              placeholder="Native subtitle (optional)"
              className="rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
            <div className="flex gap-2">
              <select
                value={cLevel}
                onChange={(e) => setCLevel(e.target.value as CourseLevel)}
                className="flex-1 rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <input
                type="number"
                min={1}
                max={200}
                value={cHours}
                onChange={(e) => setCHours(Number(e.target.value))}
                className="w-20 rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 font-mono text-sm tabular-nums dark:border-[#373D39] dark:bg-[#161917]"
              />
            </div>
          </div>
          <textarea
            required
            rows={2}
            value={cDesc}
            onChange={(e) => setCDesc(e.target.value)}
            placeholder="Course description"
            className="w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
          />
          <textarea
            rows={2}
            value={cObj}
            onChange={(e) => setCObj(e.target.value)}
            placeholder="Learning objectives (one per line)"
            className="w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3 py-2 text-sm dark:border-[#373D39] dark:bg-[#161917]"
          />
          {error && <p className="text-sm text-[#B83E29]">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNewCourse(false)} className="rounded-lg border border-[#DCD3C6] px-4 py-2 text-sm dark:border-[#3A403C]">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-[#E8644C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF523C]">
              Create course
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D4CBBF] p-10 text-center text-sm text-[#58615C] dark:border-[#3A403C] dark:text-[#AEB5B0]">
          No courses match those filters yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const enrolled = workspace.enrolledCourseIds.includes(course.id);
            const cLessons = workspace.lessons.filter((l) => l.courseId === course.id);
            const done = cLessons.filter((l) => workspace.completedLessonIds.includes(l.id)).length;
            return (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E4DCD0] bg-white dark:border-[#2C322E] dark:bg-[#1E2220]"
              >
                <CourseArtwork course={course} className="aspect-[4/3] w-full" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                    <span>{course.language} · {course.level} · {course.estimatedHours}h</span>
                    {enrolled && <span className="font-medium text-[#268D6D] dark:text-[#4BB894]">Enrolled</span>}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">{course.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">
                    {course.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#EDE6DA] pt-4 dark:border-[#2C322E]">
                    <span className="font-mono text-xs tabular-nums text-[#58615C] dark:text-[#98A09B]">
                      {done}/{cLessons.length} done
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const ws = await api.toggleEnroll(course.id);
                          onUpdateWorkspace(ws);
                        }}
                        className="whitespace-nowrap rounded-lg border border-[#DCD3C6] px-3 py-1.5 text-xs font-medium hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:hover:bg-[#262B28]"
                      >
                        {enrolled ? 'Unenroll' : 'Enroll'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCourse(course.id)}
                        className="whitespace-nowrap rounded-lg bg-[#1F2421] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#323A35] dark:bg-[#F2EFE9] dark:text-[#1F2421]"
                      >
                        Open lessons
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

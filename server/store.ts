import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  Course,
  CourseLevel,
  ExerciseAttempt,
  Lesson,
  ListeningAttempt,
  PlannedSession,
  PublicCatalog,
  PublicExerciseItem,
  PublicListeningLesson,
  StudyLogEntry,
  ThemeMode,
  UserGrammarState,
  UserProfile,
  VocabItem,
  WorkspacePayload,
  WorkspaceStats,
} from '../src/shared/types.ts';
import {
  SEED_COURSES,
  SEED_EXERCISES,
  SEED_GRAMMAR,
  SEED_LESSONS,
  SEED_LISTENING,
  SEED_PRONUNCIATION,
  SEED_VOCAB,
} from './seedData.ts';

interface StoredUser extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
}

interface StoredSession {
  tokenHash: string;
  userId: string;
  expiresAt: string;
}

interface UserWorkspaceData {
  enrolledCourseIds: string[];
  completedLessonIds: string[];
  bookmarkedLessonIds: string[];
  vocab: VocabItem[];
  grammarStates: Record<string, UserGrammarState>;
  plannedSessions: PlannedSession[];
  studyLogs: StudyLogEntry[];
  exerciseAttempts: ExerciseAttempt[];
  listeningAttempts: ListeningAttempt[];
  customCourses: Course[];
  customLessons: Lesson[];
}

interface StoreSchema {
  version: number;
  users: StoredUser[];
  sessions: StoredSession[];
  workspaces: Record<string, UserWorkspaceData>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'lingualab-store.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function dateDaysAgoISO(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function ensureStoreFile(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreSchema = {
      version: 1,
      users: [],
      sessions: [],
      workspaces: {},
    };
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreSchema;
    if (!parsed || !Array.isArray(parsed.users) || !parsed.workspaces) {
      throw new Error('Malformed store');
    }
    if (!Array.isArray(parsed.sessions)) {
      parsed.sessions = [];
    }
    return parsed;
  } catch {
    const fallback: StoreSchema = {
      version: 1,
      users: [],
      sessions: [],
      workspaces: {},
    };
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(store: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let storeCache: StoreSchema | null = null;

export function getStore(): StoreSchema {
  if (!storeCache) {
    storeCache = ensureStoreFile();
  }
  return storeCache;
}

export function commitStore(): void {
  if (storeCache) {
    saveStore(storeCache);
  }
}

export function hashPassword(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createSession(userId: string): string {
  const store = getStore();
  const now = Date.now();
  store.sessions = store.sessions.filter((s) => Date.parse(s.expiresAt) > now);
  const rawToken = crypto.randomBytes(32).toString('hex');
  store.sessions.push({
    tokenHash: hashToken(rawToken),
    userId,
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  });
  commitStore();
  return rawToken;
}

export function revokeSession(rawToken: string): void {
  const store = getStore();
  const target = hashToken(rawToken);
  store.sessions = store.sessions.filter((s) => s.tokenHash !== target);
  commitStore();
}

export function getUserByToken(rawToken: string): StoredUser | null {
  const store = getStore();
  const target = hashToken(rawToken);
  const now = Date.now();
  const session = store.sessions.find((s) => s.tokenHash === target && Date.parse(s.expiresAt) > now);
  if (!session) return null;
  return store.users.find((u) => u.id === session.userId) ?? null;
}

export function sanitizeUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    preferredLanguage: user.preferredLanguage,
    dailyGoalMinutes: user.dailyGoalMinutes,
    theme: user.theme,
    createdAt: user.createdAt,
  };
}

export function createInitialWorkspace(preferredLanguage: string): UserWorkspaceData {
  const matchingCourse = SEED_COURSES.find((c) => c.language === preferredLanguage) ?? SEED_COURSES[0];
  const enrolledCourseIds = Array.from(new Set([matchingCourse.id, 'course-fr']));
  const today = todayISO();

  return {
    enrolledCourseIds,
    completedLessonIds: [],
    bookmarkedLessonIds: ['les-es-1'],
    vocab: SEED_VOCAB.map((v) => ({ ...v })),
    grammarStates: {},
    plannedSessions: [
      {
        id: `plan-${crypto.randomBytes(4).toString('hex')}`,
        title: `Review ${matchingCourse.language} greetings & café words`,
        language: matchingCourse.language,
        lessonId: SEED_LESSONS.find((l) => l.courseId === matchingCourse.id)?.id,
        date: today,
        timeSlot: '18:30',
        durationMinutes: 15,
        notes: 'Read aloud once, then review flashcards.',
        completed: false,
      },
      {
        id: `plan-${crypto.randomBytes(4).toString('hex')}`,
        title: 'French bakery listening cadence practice',
        language: 'French',
        date: dateDaysAgoISO(-1),
        timeSlot: '08:15',
        durationMinutes: 10,
        notes: 'Loop audio at 0.75× first, then answer comprehension prompt.',
        completed: false,
      },
    ],
    studyLogs: [],
    exerciseAttempts: [],
    listeningAttempts: [],
    customCourses: [],
    customLessons: [],
  };
}

export function getOrCreateWorkspace(userId: string, preferredLanguage = 'Spanish'): UserWorkspaceData {
  const store = getStore();
  if (!store.workspaces[userId]) {
    store.workspaces[userId] = createInitialWorkspace(preferredLanguage);
    commitStore();
  }
  return store.workspaces[userId];
}

export function logStudyActivity(
  ws: UserWorkspaceData,
  category: StudyLogEntry['category'],
  language: string,
  minutes: number,
  detail: string
): void {
  const safeMinutes = Math.max(1, Math.min(240, Math.round(minutes)));
  ws.studyLogs.unshift({
    id: `log-${crypto.randomBytes(4).toString('hex')}`,
    date: todayISO(),
    timestamp: new Date().toISOString(),
    minutes: safeMinutes,
    category,
    language,
    detail: detail.slice(0, 140),
  });
  if (ws.studyLogs.length > 500) {
    ws.studyLogs = ws.studyLogs.slice(0, 500);
  }
}

function computeStreakDays(logs: StudyLogEntry[]): number {
  const activeDates = new Set(logs.map((l) => l.date));
  if (activeDates.size === 0) return 0;
  let streak = 0;
  const startOffset = activeDates.has(todayISO()) ? 0 : activeDates.has(dateDaysAgoISO(1)) ? 1 : -1;
  if (startOffset === -1) return 0;
  for (let i = startOffset; i < 365; i++) {
    if (activeDates.has(dateDaysAgoISO(i))) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

function computeStats(user: StoredUser, ws: UserWorkspaceData, allCourses: Course[], allLessons: Lesson[]): WorkspaceStats {
  const today = todayISO();
  const todayMinutes = ws.studyLogs
    .filter((l) => l.date === today)
    .reduce((acc, l) => acc + l.minutes, 0);
  const totalStudyMinutes = ws.studyLogs.reduce((acc, l) => acc + l.minutes, 0);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklySeries: WorkspaceStats['weeklySeries'] = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = dateDaysAgoISO(i);
    const d = new Date(`${dateStr}T00:00:00Z`);
    const mins = ws.studyLogs.filter((l) => l.date === dateStr).reduce((acc, l) => acc + l.minutes, 0);
    weeklySeries.push({
      date: dateStr,
      label: dayNames[d.getUTCDay()],
      minutes: mins,
      goal: user.dailyGoalMinutes,
    });
  }

  const monthlySeries: WorkspaceStats['monthlySeries'] = [];
  for (let w = 3; w >= 0; w--) {
    let mins = 0;
    for (let d = w * 7; d < (w + 1) * 7; d++) {
      const dateStr = dateDaysAgoISO(d);
      mins += ws.studyLogs.filter((l) => l.date === dateStr).reduce((acc, l) => acc + l.minutes, 0);
    }
    monthlySeries.push({
      label: w === 0 ? 'This wk' : `${w}w ago`,
      minutes: mins,
    });
  }

  const quizPercentages: number[] = [
    ...ws.exerciseAttempts.map((a) => (a.maxScore > 0 ? (a.score / a.maxScore) * 100 : 0)),
    ...ws.listeningAttempts.map((a) => a.scorePercent),
  ];
  const quizAveragePercent =
    quizPercentages.length > 0
      ? Math.round(quizPercentages.reduce((a, b) => a + b, 0) / quizPercentages.length)
      : 0;

  const languages = Array.from(new Set(allCourses.map((c) => c.language)));
  const languageBreakdown = languages.map((language) => {
    const langCourseIds = new Set(allCourses.filter((c) => c.language === language).map((c) => c.id));
    const langLessons = allLessons.filter((l) => langCourseIds.has(l.courseId));
    const completedLessons = langLessons.filter((l) => ws.completedLessonIds.includes(l.id)).length;
    const masteredVocab = ws.vocab.filter((v) => v.language === language && v.status === 'mastered').length;
    return {
      language,
      completedLessons,
      totalLessons: langLessons.length,
      masteredVocab,
    };
  });

  return {
    streakDays: computeStreakDays(ws.studyLogs),
    todayMinutes,
    totalStudyMinutes,
    completedLessonsCount: ws.completedLessonIds.length,
    totalLessonsCount: allLessons.length,
    masteredVocabCount: ws.vocab.filter((v) => v.status === 'mastered').length,
    learningVocabCount: ws.vocab.filter((v) => v.status === 'learning').length,
    difficultVocabCount: ws.vocab.filter((v) => v.status === 'difficult').length,
    totalVocabCount: ws.vocab.length,
    quizAveragePercent,
    attemptsCount: quizPercentages.length,
    weeklySeries,
    monthlySeries,
    languageBreakdown,
  };
}

function deterministicShuffle(items: string[], seed: string): string[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildPublicExercises(): PublicExerciseItem[] {
  return SEED_EXERCISES.map((ex) => ({
    id: ex.id,
    language: ex.language,
    level: ex.level,
    type: ex.type,
    title: ex.title,
    prompt: ex.prompt,
    context: ex.context,
    options: ex.options,
    tokens: ex.tokens ? deterministicShuffle(ex.tokens, ex.id) : undefined,
    matchingPairs: ex.matchingPairs?.map((p) => ({ id: p.id, left: p.left, right: '' })),
    matchingRightChoices: ex.matchingPairs
      ? deterministicShuffle(
          ex.matchingPairs.map((p) => p.right),
          `${ex.id}-r`
        )
      : undefined,
    points: ex.points,
  }));
}

export function buildPublicListening(): PublicListeningLesson[] {
  return SEED_LISTENING.map((l) => ({
    id: l.id,
    language: l.language,
    level: l.level,
    title: l.title,
    scenario: l.scenario,
    durationSeconds: l.durationSeconds,
    audioFile: l.audioFile,
    audioNote: l.audioNote,
    transcript: l.transcript,
    questions: l.questions.map((q) => ({ id: q.id, question: q.question, options: q.options })),
  }));
}

export function buildWorkspacePayload(user: StoredUser): WorkspacePayload {
  const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
  const allCourses = [...SEED_COURSES, ...ws.customCourses];
  const allLessons = [...SEED_LESSONS, ...ws.customLessons];

  return {
    user: sanitizeUser(user),
    courses: allCourses,
    enrolledCourseIds: ws.enrolledCourseIds,
    lessons: allLessons,
    completedLessonIds: ws.completedLessonIds,
    bookmarkedLessonIds: ws.bookmarkedLessonIds,
    vocab: ws.vocab,
    grammarTopics: SEED_GRAMMAR,
    grammarStates: ws.grammarStates,
    exercises: buildPublicExercises(),
    listeningLessons: buildPublicListening(),
    pronunciationCards: SEED_PRONUNCIATION,
    plannedSessions: ws.plannedSessions,
    studyLogs: ws.studyLogs.slice(0, 80),
    exerciseAttempts: ws.exerciseAttempts.slice(0, 50),
    listeningAttempts: ws.listeningAttempts.slice(0, 30),
    stats: computeStats(user, ws, allCourses, allLessons),
  };
}

export function buildPublicCatalog(): PublicCatalog {
  return {
    courses: SEED_COURSES,
    counts: {
      languages: SEED_COURSES.length,
      lessons: SEED_LESSONS.length,
      vocabWords: SEED_VOCAB.length,
      grammarTopics: SEED_GRAMMAR.length,
      exercises: SEED_EXERCISES.length,
      listeningTracks: SEED_LISTENING.length,
      pronunciationCards: SEED_PRONUNCIATION.length,
    },
    sampleWords: [
      { language: 'Spanish', word: 'sobremesa', phonetic: 'so-bre-ME-sa', translation: 'after-meal conversation' },
      { language: 'French', word: 'flâner', phonetic: 'flah-NAY', translation: 'to stroll leisurely' },
      { language: 'Japanese', word: '木漏れ日', phonetic: 'komorebi', translation: 'sunlight through leaves' },
      { language: 'Hindi', word: 'नमस्ते', phonetic: 'namaste', translation: 'warm respectful greeting' },
    ],
  };
}

export function isValidLevel(value: unknown): value is CourseLevel {
  return value === 'Beginner' || value === 'Intermediate' || value === 'Advanced';
}

export function isValidTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

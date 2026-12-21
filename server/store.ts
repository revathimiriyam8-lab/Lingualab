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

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


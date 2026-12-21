import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  SEED_COURSES,
  SEED_EXERCISES,
  SEED_GRAMMAR,
  SEED_LESSONS,
  SEED_LISTENING,
} from './server/seedData.ts';
import {
  buildPublicCatalog,
  buildWorkspacePayload,
  commitStore,
  createInitialWorkspace,
  createSession,
  getOrCreateWorkspace,
  getStore,
  getUserByToken,
  hashPassword,
  isValidLevel,
  isValidTheme,
  logStudyActivity,
  revokeSession,
  sanitizeUser,
  verifyPassword,
} from './server/store.ts';
import type { Course, Lesson, LessonType, VocabStatus } from './src/shared/types.ts';

interface AuthRequest extends Request {
  userId?: string;
  rawToken?: string;
}

const VALID_LESSON_TYPES: LessonType[] = ['vocabulary', 'grammar', 'reading', 'writing', 'listening'];
const VALID_VOCAB_STATUSES: VocabStatus[] = ['new', 'learning', 'mastered', 'difficult'];
const VALID_CATEGORIES = ['lesson', 'vocabulary', 'grammar', 'exercise', 'listening', 'pronunciation', 'review'] as const;

function normalizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?¿¡;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

function cleanStr(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Please sign in to access your LinguaLab workspace.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length < 20) {
    res.status(401).json({ error: 'Invalid session token.' });
    return;
  }
  const user = getUserByToken(token);
  if (!user) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.userId = user.id;
  req.rawToken = token;
  next();
}

function getAuthenticatedUser(req: AuthRequest) {
  const store = getStore();
  return store.users.find((u) => u.id === req.userId) ?? null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Public catalog for landing page
  app.get('/api/public/catalog', (_req, res) => {
    res.json(buildPublicCatalog());
  });

  // --- Auth routes ---
  app.post('/api/auth/register', (req, res) => {
    const name = cleanStr(req.body?.name, 80);
    const email = cleanStr(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const preferredLanguage = cleanStr(req.body?.preferredLanguage, 40) || 'Spanish';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const store = getStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with that email already exists. Please log in.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      preferredLanguage,
      dailyGoalMinutes: 20,
      theme: 'light' as const,
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    store.workspaces[newUser.id] = createInitialWorkspace(preferredLanguage);
    commitStore();

    const token = createSession(newUser.id);
    res.status(201).json({
      token,
      workspace: buildWorkspacePayload(newUser),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = cleanStr(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Please enter both email and password.' });
      return;
    }

    const store = getStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSession(user.id);
    res.json({
      token,
      workspace: buildWorkspacePayload(user),
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthRequest, res) => {
    if (req.rawToken) revokeSession(req.rawToken);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  // --- Full Workspace ---
  app.get('/api/workspace', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'User not found.' });
      return;
    }
    res.json(buildWorkspacePayload(user));
  });

  // --- Courses & Lessons ---
  app.post('/api/courses', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });

    const language = cleanStr(req.body?.language, 40);
    const title = cleanStr(req.body?.title, 90);
    const nativeTitle = cleanStr(req.body?.nativeTitle, 90) || title;
    const description = cleanStr(req.body?.description, 320);
    const level = isValidLevel(req.body?.level) ? req.body.level : 'Beginner';
    const estimatedHours = Math.max(1, Math.min(200, Number(req.body?.estimatedHours) || 10));
    const rawObjectives = Array.isArray(req.body?.objectives) ? req.body.objectives : [];
    const objectives = rawObjectives
      .map((o: unknown) => cleanStr(o, 140))
      .filter(Boolean)
      .slice(0, 6);

    if (!language || !title || !description) {
      res.status(400).json({ error: 'Language, title, and description are required.' });
      return;
    }

    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const course: Course = {
      id: `course-u-${crypto.randomBytes(4).toString('hex')}`,
      language,
      languageCode: language.slice(0, 2).toUpperCase(),
      title,
      nativeTitle,
      level,
      description,
      objectives: objectives.length > 0 ? objectives : [`Build practical ${language} fluency step by step`],
      estimatedHours,
      accent: 'coral',
      imageKey: 'custom',
      isCustom: true,
      ownerId: user.id,
    };
    ws.customCourses.push(course);
    if (!ws.enrolledCourseIds.includes(course.id)) {
      ws.enrolledCourseIds.push(course.id);
    }
    commitStore();
    res.status(201).json(buildWorkspacePayload(user));
  });


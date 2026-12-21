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

  app.post('/api/courses/:id/enroll', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const courseId = cleanStr(req.params.id, 60);
    const exists = [...SEED_COURSES, ...ws.customCourses].some((c) => c.id === courseId);
    if (!exists) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    if (ws.enrolledCourseIds.includes(courseId)) {
      ws.enrolledCourseIds = ws.enrolledCourseIds.filter((id) => id !== courseId);
    } else {
      ws.enrolledCourseIds.push(courseId);
    }
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.delete('/api/courses/:id', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const courseId = cleanStr(req.params.id, 60);
    const idx = ws.customCourses.findIndex((c) => c.id === courseId && c.ownerId === user.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Only custom courses you created can be deleted.' });
      return;
    }
    ws.customCourses.splice(idx, 1);
    ws.customLessons = ws.customLessons.filter((l) => l.courseId !== courseId);
    ws.enrolledCourseIds = ws.enrolledCourseIds.filter((id) => id !== courseId);
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.post('/api/courses/:courseId/lessons', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const courseId = cleanStr(req.params.courseId, 60);
    const course = [...SEED_COURSES, ...ws.customCourses].find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const title = cleanStr(req.body?.title, 100);
    const unitTitle = cleanStr(req.body?.unitTitle, 80) || 'Custom Unit';
    const summary = cleanStr(req.body?.summary, 280);
    const body = cleanStr(req.body?.body, 1500);
    const example = cleanStr(req.body?.example, 300);
    const translation = cleanStr(req.body?.translation, 300);
    const type: LessonType = VALID_LESSON_TYPES.includes(req.body?.type) ? req.body.type : 'vocabulary';
    const durationMinutes = Math.max(5, Math.min(90, Number(req.body?.durationMinutes) || 12));

    if (!title || !summary || !body) {
      res.status(400).json({ error: 'Lesson title, summary, and content are required.' });
      return;
    }

    const existingLessons = [...SEED_LESSONS, ...ws.customLessons].filter((l) => l.courseId === courseId);
    const lesson: Lesson = {
      id: `les-u-${crypto.randomBytes(4).toString('hex')}`,
      courseId,
      unitNumber: Math.max(1, Number(req.body?.unitNumber) || 1),
      unitTitle,
      order: existingLessons.length + 1,
      title,
      type,
      durationMinutes,
      summary,
      objectives: [cleanStr(req.body?.objective, 140) || `Complete ${title}`],
      sections: [
        {
          heading: 'Lesson Notes',
          body,
          example: example || undefined,
          translation: translation || undefined,
        },
      ],
      keyTakeaway: cleanStr(req.body?.keyTakeaway, 220) || summary,
      isCustom: true,
      ownerId: user.id,
    };
    ws.customLessons.push(lesson);
    commitStore();
    res.status(201).json(buildWorkspacePayload(user));
  });

  app.post('/api/lessons/:id/complete', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const lessonId = cleanStr(req.params.id, 60);
    const lesson = [...SEED_LESSONS, ...ws.customLessons].find((l) => l.id === lessonId);
    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }
    const course = [...SEED_COURSES, ...ws.customCourses].find((c) => c.id === lesson.courseId);
    if (ws.completedLessonIds.includes(lessonId)) {
      ws.completedLessonIds = ws.completedLessonIds.filter((id) => id !== lessonId);
    } else {
      ws.completedLessonIds.push(lessonId);
      logStudyActivity(ws, 'lesson', course?.language ?? 'General', lesson.durationMinutes, `Completed: ${lesson.title}`);
    }
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.post('/api/lessons/:id/bookmark', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const lessonId = cleanStr(req.params.id, 60);
    if (ws.bookmarkedLessonIds.includes(lessonId)) {
      ws.bookmarkedLessonIds = ws.bookmarkedLessonIds.filter((id) => id !== lessonId);
    } else {
      ws.bookmarkedLessonIds.push(lessonId);
    }
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  // --- Vocabulary Studio ---
  app.post('/api/vocab', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);

    const language = cleanStr(req.body?.language, 40);
    const word = cleanStr(req.body?.word, 100);
    const translation = cleanStr(req.body?.translation, 120);
    const definition = cleanStr(req.body?.definition, 280);
    if (!language || !word || !translation) {
      res.status(400).json({ error: 'Language, word, and translation are required.' });
      return;
    }

    const newItem = {
      id: `voc-u-${crypto.randomBytes(4).toString('hex')}`,
      language,
      word,
      phonetic: cleanStr(req.body?.phonetic, 80) || undefined,
      translation,
      definition: definition || translation,
      exampleSentence: cleanStr(req.body?.exampleSentence, 260),
      exampleTranslation: cleanStr(req.body?.exampleTranslation, 260),
      partOfSpeech: cleanStr(req.body?.partOfSpeech, 40) || 'noun',
      topic: cleanStr(req.body?.topic, 50) || 'Daily Life',
      difficulty: isValidLevel(req.body?.difficulty) ? req.body.difficulty : 'Beginner',
      status: VALID_VOCAB_STATUSES.includes(req.body?.status) ? (req.body.status as VocabStatus) : 'new',
      reviewCount: 0,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    ws.vocab.unshift(newItem);
    logStudyActivity(ws, 'vocabulary', language, 2, `Added word: ${word}`);
    commitStore();
    res.status(201).json(buildWorkspacePayload(user));
  });

  app.patch('/api/vocab/:id', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const item = ws.vocab.find((v) => v.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Vocabulary word not found.' });
      return;
    }
    if (VALID_VOCAB_STATUSES.includes(req.body?.status)) {
      item.status = req.body.status as VocabStatus;
      item.reviewCount += 1;
      item.lastReviewedAt = new Date().toISOString();
      if (req.body?.fromFlashcard) {
        logStudyActivity(ws, 'review', item.language, 1, `Reviewed "${item.word}" → ${item.status}`);
      }
    }
    if (typeof req.body?.word === 'string' && req.body.word.trim()) item.word = cleanStr(req.body.word, 100);
    if (typeof req.body?.translation === 'string' && req.body.translation.trim()) item.translation = cleanStr(req.body.translation, 120);
    if (typeof req.body?.definition === 'string') item.definition = cleanStr(req.body.definition, 280);
    if (typeof req.body?.phonetic === 'string') item.phonetic = cleanStr(req.body.phonetic, 80);
    if (typeof req.body?.exampleSentence === 'string') item.exampleSentence = cleanStr(req.body.exampleSentence, 260);
    if (typeof req.body?.exampleTranslation === 'string') item.exampleTranslation = cleanStr(req.body.exampleTranslation, 260);
    if (typeof req.body?.topic === 'string' && req.body.topic.trim()) item.topic = cleanStr(req.body.topic, 50);
    if (typeof req.body?.partOfSpeech === 'string' && req.body.partOfSpeech.trim()) item.partOfSpeech = cleanStr(req.body.partOfSpeech, 40);
    if (isValidLevel(req.body?.difficulty)) item.difficulty = req.body.difficulty;

    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.delete('/api/vocab/:id', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const before = ws.vocab.length;
    ws.vocab = ws.vocab.filter((v) => v.id !== req.params.id);
    if (ws.vocab.length === before) {
      res.status(404).json({ error: 'Word not found.' });
      return;
    }
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  // --- Grammar Studio ---
  app.post('/api/grammar/:id/bookmark', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const topic = SEED_GRAMMAR.find((g) => g.id === req.params.id);
    if (!topic) return void res.status(404).json({ error: 'Grammar topic not found.' });
    const current = ws.grammarStates[topic.id] ?? { bookmarked: false, note: '', practiceCorrect: 0, practiceTotal: 0 };
    current.bookmarked = !current.bookmarked;
    ws.grammarStates[topic.id] = current;
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.patch('/api/grammar/:id/note', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const topic = SEED_GRAMMAR.find((g) => g.id === req.params.id);
    if (!topic) return void res.status(404).json({ error: 'Grammar topic not found.' });
    const current = ws.grammarStates[topic.id] ?? { bookmarked: false, note: '', practiceCorrect: 0, practiceTotal: 0 };
    current.note = cleanStr(req.body?.note, 1500);
    ws.grammarStates[topic.id] = current;
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.post('/api/grammar/:id/practice', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const topic = SEED_GRAMMAR.find((g) => g.id === req.params.id);
    if (!topic) return void res.status(404).json({ error: 'Grammar topic not found.' });
    const practiceItem = topic.practice.find((p) => p.id === req.body?.practiceId);
    if (!practiceItem) return void res.status(404).json({ error: 'Practice item not found.' });

    const selectedIndex = Number(req.body?.selectedIndex);
    const correct = selectedIndex === practiceItem.correctIndex;
    const current = ws.grammarStates[topic.id] ?? { bookmarked: false, note: '', practiceCorrect: 0, practiceTotal: 0 };
    current.practiceTotal += 1;
    if (correct) current.practiceCorrect += 1;
    ws.grammarStates[topic.id] = current;
    logStudyActivity(ws, 'grammar', topic.language, 3, `Practiced grammar: ${topic.title}`);
    commitStore();

    res.json({
      correct,
      correctIndex: practiceItem.correctIndex,
      explanation: practiceItem.explanation,
      workspace: buildWorkspacePayload(user),
    });
  });

  // --- Interactive Exercises (Server-side scoring!) ---
  app.post('/api/exercises/:id/submit', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const ex = SEED_EXERCISES.find((item) => item.id === req.params.id);
    if (!ex) return void res.status(404).json({ error: 'Exercise not found.' });

    let correct = false;
    let submittedDisplay = '';
    let expectedDisplay = '';

    if (ex.type === 'multiple_choice' || ex.type === 'sentence_completion') {
      const idx = Number(req.body?.selectedIndex);
      correct = Number.isInteger(idx) && idx === ex.correctIndex;
      submittedDisplay = ex.options?.[idx] ?? '(no choice)';
      expectedDisplay = ex.options?.[ex.correctIndex ?? 0] ?? '';
    } else if (ex.type === 'fill_blank' || ex.type === 'translation') {
      const ans = cleanStr(req.body?.textAnswer, 200);
      const norm = normalizeText(ans);
      const accepted = Array.isArray(ex.correctAnswer)
        ? ex.correctAnswer.map(normalizeText)
        : [normalizeText(ex.correctAnswer)];
      correct = norm.length > 0 && accepted.includes(norm);
      submittedDisplay = ans || '(blank)';
      expectedDisplay = Array.isArray(ex.correctAnswer) ? ex.correctAnswer[0] : (ex.correctAnswer ?? '');
    } else if (ex.type === 'word_order') {
      const order: string[] = Array.isArray(req.body?.orderedTokens)
        ? req.body.orderedTokens.map((t: unknown) => cleanStr(t, 60)).filter(Boolean)
        : [];
      const joined = normalizeText(order.join(' '));
      const target = normalizeText(typeof ex.correctAnswer === 'string' ? ex.correctAnswer : '');
      correct = joined.length > 0 && joined === target;
      submittedDisplay = order.join(' ') || '(empty)';
      expectedDisplay = typeof ex.correctAnswer === 'string' ? ex.correctAnswer : '';
    } else if (ex.type === 'matching' && ex.matchingPairs) {
      const userMap = (req.body?.matches && typeof req.body.matches === 'object') ? req.body.matches as Record<string, string> : {};
      let matchedCount = 0;
      for (const pair of ex.matchingPairs) {
        if (userMap[pair.id] === pair.right) matchedCount++;
      }
      correct = matchedCount === ex.matchingPairs.length;
      submittedDisplay = `${matchedCount}/${ex.matchingPairs.length} pairs matched`;
      expectedDisplay = ex.matchingPairs.map((p) => `${p.left} = ${p.right}`).join(', ');
    }

    const score = correct ? ex.points : 0;
    const attempt = {
      id: `att-${crypto.randomBytes(4).toString('hex')}`,
      exerciseId: ex.id,
      exerciseTitle: ex.title,
      exerciseType: ex.type,
      language: ex.language,
      correct,
      score,
      maxScore: ex.points,
      submittedAnswer: submittedDisplay.slice(0, 180),
      feedback: correct ? ex.explanation : `${ex.explanation} Expected: ${expectedDisplay}`,
      timestamp: new Date().toISOString(),
    };
    ws.exerciseAttempts.unshift(attempt);
    if (ws.exerciseAttempts.length > 100) ws.exerciseAttempts = ws.exerciseAttempts.slice(0, 100);
    logStudyActivity(ws, 'exercise', ex.language, 4, `${correct ? 'Passed' : 'Tried'} exercise: ${ex.title}`);
    commitStore();

    res.json({
      attempt,
      correct,
      expectedAnswer: expectedDisplay,
      explanation: ex.explanation,
      workspace: buildWorkspacePayload(user),
    });
  });

  // --- Listening Practice (Server-side comprehension scoring) ---
  app.post('/api/listening/:id/submit', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const lesson = SEED_LISTENING.find((l) => l.id === req.params.id);
    if (!lesson) return void res.status(404).json({ error: 'Listening lesson not found.' });

    const answers = (req.body?.answers && typeof req.body.answers === 'object')
      ? req.body.answers as Record<string, number>
      : {};

    let correctCount = 0;
    const results = lesson.questions.map((q) => {
      const selected = Number(answers[q.id]);
      const isCorrect = Number.isInteger(selected) && selected === q.correctIndex;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        correct: isCorrect,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });

    const totalQuestions = lesson.questions.length;
    const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    ws.listeningAttempts.unshift({
      id: `lat-${crypto.randomBytes(4).toString('hex')}`,
      listeningId: lesson.id,
      title: lesson.title,
      language: lesson.language,
      correctCount,
      totalQuestions,
      scorePercent,
      timestamp: new Date().toISOString(),
    });
    logStudyActivity(ws, 'listening', lesson.language, 5, `Listening check: ${lesson.title} (${scorePercent}%)`);
    commitStore();

    res.json({
      correctCount,
      totalQuestions,
      scorePercent,
      results,
      workspace: buildWorkspacePayload(user),
    });
  });

  // --- Study Planner ---
  app.post('/api/planner/sessions', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);

    const title = cleanStr(req.body?.title, 100);
    const language = cleanStr(req.body?.language, 40) || user.preferredLanguage;
    const date = cleanStr(req.body?.date, 10);
    const timeSlot = cleanStr(req.body?.timeSlot, 10) || '18:00';
    const durationMinutes = Math.max(5, Math.min(180, Number(req.body?.durationMinutes) || 15));

    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Please provide a session title and valid date.' });
      return;
    }

    ws.plannedSessions.push({
      id: `plan-${crypto.randomBytes(4).toString('hex')}`,
      title,
      language,
      lessonId: cleanStr(req.body?.lessonId, 60) || undefined,
      date,
      timeSlot,
      durationMinutes,
      notes: cleanStr(req.body?.notes, 240) || undefined,
      completed: false,
    });
    ws.plannedSessions.sort((a, b) => `${a.date}${a.timeSlot}`.localeCompare(`${b.date}${b.timeSlot}`));
    commitStore();
    res.status(201).json(buildWorkspacePayload(user));
  });

  app.patch('/api/planner/sessions/:id', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    const item = ws.plannedSessions.find((s) => s.id === req.params.id);
    if (!item) return void res.status(404).json({ error: 'Planned session not found.' });

    if (typeof req.body?.completed === 'boolean') {
      const wasCompleted = item.completed;
      item.completed = req.body.completed;
      if (!wasCompleted && item.completed) {
        logStudyActivity(ws, 'review', item.language, item.durationMinutes, `Planned session done: ${item.title}`);
      }
    }
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.delete('/api/planner/sessions/:id', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);
    ws.plannedSessions = ws.plannedSessions.filter((s) => s.id !== req.params.id);
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.post('/api/planner/log-study', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);

    const minutes = Math.max(1, Math.min(240, Number(req.body?.minutes) || 10));
    const language = cleanStr(req.body?.language, 40) || user.preferredLanguage;
    const detail = cleanStr(req.body?.detail, 120) || 'Self-paced study session';
    const rawCat = req.body?.category;
    const category = VALID_CATEGORIES.includes(rawCat) ? rawCat : 'review';

    logStudyActivity(ws, category, language, minutes, detail);
    commitStore();
    res.status(201).json(buildWorkspacePayload(user));
  });

  // --- Settings & Export / Import ---
  app.patch('/api/settings', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });

    if (typeof req.body?.name === 'string' && cleanStr(req.body.name, 80).length >= 2) {
      user.name = cleanStr(req.body.name, 80);
    }
    if (typeof req.body?.preferredLanguage === 'string' && cleanStr(req.body.preferredLanguage, 40)) {
      user.preferredLanguage = cleanStr(req.body.preferredLanguage, 40);
    }
    if (req.body?.dailyGoalMinutes !== undefined) {
      const mins = Number(req.body.dailyGoalMinutes);
      if (Number.isFinite(mins) && mins >= 5 && mins <= 240) {
        user.dailyGoalMinutes = Math.round(mins);
      }
    }
    if (isValidTheme(req.body?.theme)) {
      user.theme = req.body.theme;
    }
    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  app.get('/api/export', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);

    const exportPayload = {
      app: 'LinguaLab',
      exportedAt: new Date().toISOString(),
      schemaVersion: 1,
      profile: {
        preferredLanguage: user.preferredLanguage,
        dailyGoalMinutes: user.dailyGoalMinutes,
        theme: user.theme,
      },
      data: {
        enrolledCourseIds: ws.enrolledCourseIds,
        completedLessonIds: ws.completedLessonIds,
        bookmarkedLessonIds: ws.bookmarkedLessonIds,
        vocab: ws.vocab,
        grammarStates: ws.grammarStates,
        plannedSessions: ws.plannedSessions,
        studyLogs: ws.studyLogs,
        exerciseAttempts: ws.exerciseAttempts,
        listeningAttempts: ws.listeningAttempts,
      },
    };
    res.setHeader('Content-Disposition', 'attachment; filename="lingualab-progress.json"');
    res.json(exportPayload);
  });

  app.post('/api/import', requireAuth, (req: AuthRequest, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return void res.status(401).json({ error: 'Unauthorized' });
    const ws = getOrCreateWorkspace(user.id, user.preferredLanguage);

    const payload = req.body;
    if (!payload || payload.app !== 'LinguaLab' || typeof payload.data !== 'object' || !payload.data) {
      res.status(400).json({ error: 'Invalid LinguaLab backup file format.' });
      return;
    }

    const d = payload.data as Record<string, unknown>;
    if (Array.isArray(d.enrolledCourseIds)) {
      ws.enrolledCourseIds = d.enrolledCourseIds.filter((x): x is string => typeof x === 'string').slice(0, 50);
    }
    if (Array.isArray(d.completedLessonIds)) {
      ws.completedLessonIds = d.completedLessonIds.filter((x): x is string => typeof x === 'string').slice(0, 200);
    }
    if (Array.isArray(d.bookmarkedLessonIds)) {
      ws.bookmarkedLessonIds = d.bookmarkedLessonIds.filter((x): x is string => typeof x === 'string').slice(0, 200);
    }
    if (Array.isArray(d.vocab)) {
      ws.vocab = d.vocab
        .slice(0, 500)
        .filter((v): v is Record<string, unknown> => Boolean(v && typeof v === 'object' && typeof v.word === 'string' && typeof v.translation === 'string'))
        .map((v) => ({
          id: cleanStr(v.id, 60) || `voc-imp-${crypto.randomBytes(4).toString('hex')}`,
          language: cleanStr(v.language, 40) || 'Spanish',
          word: cleanStr(v.word, 100),
          phonetic: cleanStr(v.phonetic, 80) || undefined,
          translation: cleanStr(v.translation, 120),
          definition: cleanStr(v.definition, 280),
          exampleSentence: cleanStr(v.exampleSentence, 260),
          exampleTranslation: cleanStr(v.exampleTranslation, 260),
          partOfSpeech: cleanStr(v.partOfSpeech, 40) || 'noun',
          topic: cleanStr(v.topic, 50) || 'Imported',
          difficulty: isValidLevel(v.difficulty) ? v.difficulty : 'Beginner',
          status: VALID_VOCAB_STATUSES.includes(v.status as VocabStatus) ? (v.status as VocabStatus) : 'new',
          reviewCount: Math.max(0, Math.min(10000, Number(v.reviewCount) || 0)),
          createdAt: typeof v.createdAt === 'string' ? v.createdAt : new Date().toISOString(),
        }));
    }
    if (d.grammarStates && typeof d.grammarStates === 'object') {
      const nextStates: typeof ws.grammarStates = {};
      for (const [k, raw] of Object.entries(d.grammarStates as Record<string, unknown>).slice(0, 100)) {
        if (raw && typeof raw === 'object') {
          const obj = raw as Record<string, unknown>;
          nextStates[cleanStr(k, 60)] = {
            bookmarked: Boolean(obj.bookmarked),
            note: cleanStr(obj.note, 1500),
            practiceCorrect: Math.max(0, Number(obj.practiceCorrect) || 0),
            practiceTotal: Math.max(0, Number(obj.practiceTotal) || 0),
          };
        }
      }
      ws.grammarStates = nextStates;
    }
    if (payload.profile && typeof payload.profile === 'object') {
      const p = payload.profile as Record<string, unknown>;
      if (typeof p.preferredLanguage === 'string' && p.preferredLanguage.trim()) {
        user.preferredLanguage = cleanStr(p.preferredLanguage, 40);
      }
      if (typeof p.dailyGoalMinutes === 'number' && p.dailyGoalMinutes >= 5 && p.dailyGoalMinutes <= 240) {
        user.dailyGoalMinutes = Math.round(p.dailyGoalMinutes);
      }
      if (isValidTheme(p.theme)) {
        user.theme = p.theme;
      }
    }

    commitStore();
    res.json(buildWorkspacePayload(user));
  });

  // Fallback 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve Vite dev middleware in development or built dist in production
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LinguaLab server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LinguaLab server:', err);
  process.exit(1);
});

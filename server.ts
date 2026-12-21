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

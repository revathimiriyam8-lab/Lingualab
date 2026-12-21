import type {
  CourseLevel,
  PublicCatalog,
  ThemeMode,
  VocabStatus,
  WorkspacePayload,
} from '../shared/types';

// Keep auth token strictly in JS memory (never localStorage or sessionStorage)
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  getPublicCatalog: () => request<PublicCatalog>('/api/public/catalog'),

  register: (body: { name: string; email: string; password: string; preferredLanguage: string }) =>
    request<{ token: string; workspace: WorkspacePayload }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; workspace: WorkspacePayload }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getWorkspace: () => request<WorkspacePayload>('/api/workspace'),

  createCourse: (body: {
    language: string;
    title: string;
    nativeTitle?: string;
    level: CourseLevel;
    description: string;
    estimatedHours: number;
    objectives: string[];
  }) => request<WorkspacePayload>('/api/courses', { method: 'POST', body: JSON.stringify(body) }),

  toggleEnroll: (courseId: string) =>
    request<WorkspacePayload>(`/api/courses/${encodeURIComponent(courseId)}/enroll`, { method: 'POST' }),

  deleteCourse: (courseId: string) =>
    request<WorkspacePayload>(`/api/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' }),

  createLesson: (
    courseId: string,
    body: {
      title: string;
      unitTitle: string;
      type: string;
      durationMinutes: number;
      summary: string;
      body: string;
      example?: string;
      translation?: string;
      objective?: string;
      keyTakeaway?: string;
    }
  ) =>
    request<WorkspacePayload>(`/api/courses/${encodeURIComponent(courseId)}/lessons`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  toggleLessonComplete: (lessonId: string) =>
    request<WorkspacePayload>(`/api/lessons/${encodeURIComponent(lessonId)}/complete`, { method: 'POST' }),

  toggleLessonBookmark: (lessonId: string) =>
    request<WorkspacePayload>(`/api/lessons/${encodeURIComponent(lessonId)}/bookmark`, { method: 'POST' }),

  addVocab: (body: {
    language: string;
    word: string;
    phonetic?: string;
    translation: string;
    definition: string;
    exampleSentence: string;
    exampleTranslation: string;
    partOfSpeech: string;
    topic: string;
    difficulty: CourseLevel;
    status: VocabStatus;
  }) => request<WorkspacePayload>('/api/vocab', { method: 'POST', body: JSON.stringify(body) }),

  updateVocab: (
    id: string,
    body: Partial<{
      word: string;
      phonetic: string;
      translation: string;
      definition: string;
      exampleSentence: string;
      exampleTranslation: string;
      partOfSpeech: string;
      topic: string;
      difficulty: CourseLevel;
      status: VocabStatus;
      fromFlashcard: boolean;
    }>
  ) => request<WorkspacePayload>(`/api/vocab/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),

  deleteVocab: (id: string) =>
    request<WorkspacePayload>(`/api/vocab/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  toggleGrammarBookmark: (id: string) =>
    request<WorkspacePayload>(`/api/grammar/${encodeURIComponent(id)}/bookmark`, { method: 'POST' }),

  saveGrammarNote: (id: string, note: string) =>
    request<WorkspacePayload>(`/api/grammar/${encodeURIComponent(id)}/note`, {
      method: 'PATCH',
      body: JSON.stringify({ note }),
    }),

  submitGrammarPractice: (id: string, practiceId: string, selectedIndex: number) =>
    request<{ correct: boolean; correctIndex: number; explanation: string; workspace: WorkspacePayload }>(
      `/api/grammar/${encodeURIComponent(id)}/practice`,
      { method: 'POST', body: JSON.stringify({ practiceId, selectedIndex }) }
    ),

  submitExercise: (
    id: string,
    payload: {
      selectedIndex?: number;
      textAnswer?: string;
      orderedTokens?: string[];
      matches?: Record<string, string>;
    }
  ) =>
    request<{
      attempt: WorkspacePayload['exerciseAttempts'][number];
      correct: boolean;
      expectedAnswer: string;
      explanation: string;
      workspace: WorkspacePayload;
    }>(`/api/exercises/${encodeURIComponent(id)}/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitListening: (id: string, answers: Record<string, number>) =>
    request<{
      correctCount: number;
      totalQuestions: number;
      scorePercent: number;
      results: { questionId: string; correct: boolean; correctIndex: number; explanation: string }[];
      workspace: WorkspacePayload;
    }>(`/api/listening/${encodeURIComponent(id)}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  addPlannedSession: (body: {
    title: string;
    language: string;
    lessonId?: string;
    date: string;
    timeSlot: string;
    durationMinutes: number;
    notes?: string;
  }) => request<WorkspacePayload>('/api/planner/sessions', { method: 'POST', body: JSON.stringify(body) }),

  togglePlannedSession: (id: string, completed: boolean) =>
    request<WorkspacePayload>(`/api/planner/sessions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),

  deletePlannedSession: (id: string) =>
    request<WorkspacePayload>(`/api/planner/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  logStudy: (body: { minutes: number; language: string; category: string; detail: string }) =>
    request<WorkspacePayload>('/api/planner/log-study', { method: 'POST', body: JSON.stringify(body) }),

  updateSettings: (body: Partial<{ name: string; preferredLanguage: string; dailyGoalMinutes: number; theme: ThemeMode }>) =>
    request<WorkspacePayload>('/api/settings', { method: 'PATCH', body: JSON.stringify(body) }),

  exportProgress: () => request<Record<string, unknown>>('/api/export'),

  importProgress: (payload: unknown) =>
    request<WorkspacePayload>('/api/import', { method: 'POST', body: JSON.stringify(payload) }),
};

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

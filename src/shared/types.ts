export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type LessonType = 'vocabulary' | 'grammar' | 'reading' | 'writing' | 'listening';
export type VocabStatus = 'new' | 'learning' | 'mastered' | 'difficult';
export type ExerciseType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'word_order'
  | 'sentence_completion'
  | 'matching'
  | 'translation';
export type ThemeMode = 'light' | 'dark';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  preferredLanguage: string;
  dailyGoalMinutes: number;
  theme: ThemeMode;
  createdAt: string;
}

export interface Course {
  id: string;
  language: string;
  languageCode: string;
  title: string;
  nativeTitle: string;
  level: CourseLevel;
  description: string;
  objectives: string[];
  estimatedHours: number;
  accent: 'coral' | 'mint' | 'charcoal' | 'ochre';
  imageKey: 'japanese' | 'spanish' | 'french' | 'english' | 'german' | 'hindi' | 'custom';
  isCustom?: boolean;
  ownerId?: string;
}

export interface LessonSection {
  heading: string;
  body: string;
  example?: string;
  translation?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  unitNumber: number;
  unitTitle: string;
  order: number;
  title: string;
  type: LessonType;
  durationMinutes: number;
  summary: string;
  objectives: string[];
  sections: LessonSection[];
  keyTakeaway: string;
  isCustom?: boolean;
  ownerId?: string;
}

export interface VocabItem {
  id: string;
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
  reviewCount: number;
  lastReviewedAt?: string;
  isCustom?: boolean;
  createdAt: string;
}

export interface GrammarExample {
  sentence: string;
  translation: string;
  highlight: string;
}

export interface GrammarMistake {
  wrong: string;
  right: string;
  reason: string;
}

export interface GrammarPracticeItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarTopic {
  id: string;
  language: string;
  level: CourseLevel;
  title: string;
  summary: string;
  explanation: string;
  formula?: string;
  examples: GrammarExample[];
  commonMistakes: GrammarMistake[];
  practice: GrammarPracticeItem[];
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface ExerciseItem {
  id: string;
  language: string;
  level: CourseLevel;
  type: ExerciseType;
  title: string;
  prompt: string;
  context?: string;
  options?: string[];
  /** Word pool for word_order (shuffled on client) */
  tokens?: string[];
  /** Pairs for matching (right column shuffled on client) */
  matchingPairs?: MatchingPair[];
  /** Accepted answer(s) stripped before sending to client */
  correctAnswer?: string | string[];
  correctIndex?: number;
  explanation: string;
  points: number;
}

/** Client-safe exercise item without answer keys */
export interface PublicExerciseItem {
  id: string;
  language: string;
  level: CourseLevel;
  type: ExerciseType;
  title: string;
  prompt: string;
  context?: string;
  options?: string[];
  tokens?: string[];
  matchingPairs?: { id: string; left: string; right: string }[];
  matchingRightChoices?: string[];
  points: number;
}

export interface ListeningQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TranscriptLine {
  speaker: string;
  text: string;
  romanization?: string;
  translation: string;
}

export interface ListeningLesson {
  id: string;
  language: string;
  level: CourseLevel;
  title: string;
  scenario: string;
  durationSeconds: number;
  audioFile: string;
  audioNote: string;
  transcript: TranscriptLine[];
  questions: ListeningQuestion[];
}

export interface PublicListeningLesson {
  id: string;
  language: string;
  level: CourseLevel;
  title: string;
  scenario: string;
  durationSeconds: number;
  audioFile: string;
  audioNote: string;
  transcript: TranscriptLine[];
  questions: { id: string; question: string; options: string[] }[];
}

export interface PronunciationCard {
  id: string;
  language: string;
  level: CourseLevel;
  word: string;
  translation: string;
  ipa: string;
  syllables: string[];
  stressedIndex: number;
  focusSound: string;
  mouthTip: string;
  commonPitfall: string;
  practicePhrase: string;
  phraseTranslation: string;
}

export interface PlannedSession {
  id: string;
  title: string;
  language: string;
  lessonId?: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  durationMinutes: number;
  notes?: string;
  completed: boolean;
}

export interface StudyLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
  minutes: number;
  category: 'lesson' | 'vocabulary' | 'grammar' | 'exercise' | 'listening' | 'pronunciation' | 'review';
  language: string;
  detail: string;
}

export interface ExerciseAttempt {
  id: string;
  exerciseId: string;
  exerciseTitle: string;
  exerciseType: ExerciseType;
  language: string;
  correct: boolean;
  score: number;
  maxScore: number;
  submittedAnswer: string;
  feedback: string;
  timestamp: string;
}

export interface ListeningAttempt {
  id: string;
  listeningId: string;
  title: string;
  language: string;
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  timestamp: string;
}

export interface UserGrammarState {
  bookmarked: boolean;
  note: string;
  practiceCorrect: number;
  practiceTotal: number;
}

export interface WorkspaceStats {
  streakDays: number;
  todayMinutes: number;
  totalStudyMinutes: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  masteredVocabCount: number;
  learningVocabCount: number;
  difficultVocabCount: number;
  totalVocabCount: number;
  quizAveragePercent: number;
  attemptsCount: number;
  weeklySeries: { date: string; label: string; minutes: number; goal: number }[];
  monthlySeries: { label: string; minutes: number }[];
  languageBreakdown: { language: string; completedLessons: number; totalLessons: number; masteredVocab: number }[];
}

export interface WorkspacePayload {
  user: UserProfile;
  courses: Course[];
  enrolledCourseIds: string[];
  lessons: Lesson[];
  completedLessonIds: string[];
  bookmarkedLessonIds: string[];
  vocab: VocabItem[];
  grammarTopics: GrammarTopic[];
  grammarStates: Record<string, UserGrammarState>;
  exercises: PublicExerciseItem[];
  listeningLessons: PublicListeningLesson[];
  pronunciationCards: PronunciationCard[];
  plannedSessions: PlannedSession[];
  studyLogs: StudyLogEntry[];
  exerciseAttempts: ExerciseAttempt[];
  listeningAttempts: ListeningAttempt[];
  stats: WorkspaceStats;
}

export interface PublicCatalog {
  courses: Course[];
  counts: {
    languages: number;
    lessons: number;
    vocabWords: number;
    grammarTopics: number;
    exercises: number;
    listeningTracks: number;
    pronunciationCards: number;
  };
  sampleWords: { language: string; word: string; phonetic: string; translation: string }[];
}

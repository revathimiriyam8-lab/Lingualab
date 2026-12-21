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

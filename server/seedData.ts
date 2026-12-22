import type {
  Course,
  ExerciseItem,
  GrammarTopic,
  Lesson,
  ListeningLesson,
  PronunciationCard,
  VocabItem,
} from '../src/shared/types.ts';

export const SEED_COURSES: Course[] = [
  {
    id: 'course-es',
    language: 'Spanish',
    languageCode: 'ES',
    title: 'Everyday Spanish Foundations',
    nativeTitle: 'Español cotidiano',
    level: 'Beginner',
    description:
      'Build natural conversational confidence for cafés, travel, greetings, and daily storytelling using clear grammar patterns.',
    objectives: [
      'Introduce yourself and ask polite questions in cafés and markets',
      'Distinguish ser vs. estar in everyday descriptions and locations',
      'Read short travel notes and respond using present-tense verbs',
    ],
    estimatedHours: 18,
    accent: 'coral',
    imageKey: 'spanish',
  },
  {
    id: 'course-fr',
    language: 'French',
    languageCode: 'FR',
    title: 'Conversational French Studio',
    nativeTitle: 'Français en pratique',
    level: 'Beginner',
    description:
      'Learn essential French phrasing, nasal vowels, polite bakery dialogues, and foundational verb structures at a calm pace.',
    objectives: [
      'Order food and navigate daily conversations politely',
      'Apply definite and indefinite articles with grammatical gender',
      'Recognize silent endings and liaison patterns while listening',
    ],
    estimatedHours: 20,
    accent: 'mint',
    imageKey: 'french',
  },
  {
    id: 'course-ja',
    language: 'Japanese',
    languageCode: 'JA',
    title: 'Practical Japanese Pathways',
    nativeTitle: '実用日本語入門',
    level: 'Beginner',
    description:
      'Master polite sentence endings, essential travel expressions, topic-marker particles, and clear mora rhythm.',
    objectives: [
      'Ask for directions and confirm times using polite desu/masu forms',
      'Understand the core particles wa (は), o (を), and ni (に)',
      'Practice balanced mora timing and common station dialogues',
    ],
    estimatedHours: 24,
    accent: 'mint',
    imageKey: 'japanese',
  },
  {
    id: 'course-de',
    language: 'German',
    languageCode: 'DE',
    title: 'Structured German Workshop',
    nativeTitle: 'Deutsch im Alltag',
    level: 'Intermediate',
    description:
      'Strengthen sentence-bracket structure, noun cases, workplace greetings, and directional phrasing across real scenarios.',
    objectives: [
      'Place finite verbs accurately in second position (V2 rule)',
      'Navigate nominative and accusative articles confidently',
      'Ask for and give clear public transit directions',
    ],
    estimatedHours: 22,
    accent: 'charcoal',
    imageKey: 'german',
  },
  {
    id: 'course-hi',
    language: 'Hindi',
    languageCode: 'HI',
    title: 'Spoken Hindi Essentials',
    nativeTitle: 'बोलचाल की हिंदी',
    level: 'Beginner',
    description:
      'Explore everyday Devanagari expressions, respectful address forms, postpositions, and vibrant market conversations.',

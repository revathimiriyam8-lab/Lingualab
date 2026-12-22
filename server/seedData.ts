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
    objectives: [
      'Greet elders and peers appropriately using aap and tum registers',
      'Follow Subject–Object–Verb order in everyday questions',
      'Ask prices, quantities, and polite requests in local shops',
    ],
    estimatedHours: 18,
    accent: 'ochre',
    imageKey: 'hindi',
  },
  {
    id: 'course-en',
    language: 'English',
    languageCode: 'EN',
    title: 'Clear Professional English',
    nativeTitle: 'Executive & Studio Fluency',
    level: 'Advanced',
    description:
      'Refine concise meeting language, nuanced modal verbs, idiomatic phrasing, and persuasive written summaries.',
    objectives: [
      'Facilitate structured project discussions with diplomatic phrasing',
      'Eliminate wordy fillers in concise updates and emails',
      'Master subtle stress shifts between noun and verb homographs',
    ],
    estimatedHours: 16,
    accent: 'charcoal',
    imageKey: 'english',
  },
];

export const SEED_LESSONS: Lesson[] = [
  {
    id: 'les-es-1',
    courseId: 'course-es',
    unitNumber: 1,
    unitTitle: 'Greetings & Daily Rituals',
    order: 1,
    title: 'Morning Café Conversations',
    type: 'vocabulary',
    durationMinutes: 12,
    summary: 'Warm greetings, ordering coffee, and closing a conversation politely in Spain and Latin America.',
    objectives: [
      'Use Buenos días and Por favor naturally',
      'Ask for a drink and request the check politely',
    ],
    sections: [
      {
        heading: 'Opening the Interaction',
        body: 'In Spanish-speaking cafés, opening with a brief greeting before making a request sets a warm, respectful tone. Avoid jumping straight into the item name.',
        example: 'Buenos días, ¿cómo está? Me gustaría un café con leche, por favor.',
        translation: 'Good morning, how are you? I would like a coffee with milk, please.',
      },
      {
        heading: 'Polite Request Frames',
        body: 'You will hear both "¿Me pone...?" (especially in Spain) and "¿Me da...?" or "Quisiera..." (widely understood everywhere).',
        example: '¿Me pone un vaso de agua y la cuenta cuando pueda?',
        translation: 'Could you bring me a glass of water and the bill when you can?',
      },
    ],
    keyTakeaway: 'Lead with a greeting, frame requests with "por favor", and close with "muchas gracias, hasta luego."',
  },
  {
    id: 'les-es-2',
    courseId: 'course-es',
    unitNumber: 1,
    unitTitle: 'Greetings & Daily Rituals',
    order: 2,
    title: 'Choosing Between Ser and Estar',
    type: 'grammar',
    durationMinutes: 15,
    summary: 'Understand why Spanish uses two verbs for "to be" and apply them accurately to identity, feelings, and location.',
    objectives: [
      'Describe permanent traits and professions with ser',
      'Express locations and changing conditions with estar',
    ],
    sections: [
      {
        heading: 'Ser: Identity & Definition',
        body: 'Use ser for nationality, profession, time, and inherent qualities that define who or what something is.',
        example: 'Elena es arquitecta y es de Valencia.',
        translation: 'Elena is an architect and is from Valencia.',
      },
      {
        heading: 'Estar: Location & State',
        body: 'Use estar for where a person or building is located—even if the building never moves—plus temporary states or moods.',
        example: 'La biblioteca está cerca de la plaza, pero hoy estoy cansado.',
        translation: 'The library is near the square, but today I am tired.',
      },
    ],
    keyTakeaway: 'Remember: how you feel and where you are always take the verb estar.',
  },
  {

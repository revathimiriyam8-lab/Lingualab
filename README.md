# LinguaLab — Language Learning Studio

LinguaLab is an interactive language learning platform built with TypeScript, React, Express, and Vite. It provides a structured learning environment for vocabulary, grammar, reading, writing, listening exercises, quizzes, and personal learning progress.

## Features

- **Learning Dashboard:** View learning progress, daily goals, study streaks, and completed lessons.
- **Language Library:** Explore and enroll in language courses.
- **Lesson Management:** Organize lessons into units and learning modules, and create custom courses and lessons.
- **Vocabulary Studio:** Create vocabulary collections with definitions, translations, and example sentences.
- **Flashcards:** Practice vocabulary using interactive flashcards.
- **Grammar Studio:** Learn grammar rules through explanations and examples.
- **Interactive Exercises:** Practice using multiple-choice, matching, sentence completion, and fill-in-the-blank exercises.
- **Listening Practice:** Access locally stored audio lessons and comprehension exercises.
- **Pronunciation Practice:** View phonetic guides and record personal pronunciation samples where browser support allows.
- **Study Planner:** Organize learning goals, study sessions, and lesson schedules.
- **Progress Analytics:** Track quiz scores, vocabulary mastery, study time, and lesson completion.
- **User Settings:** Manage learning preferences, theme settings, and export progress.

## Technology Stack

- TypeScript
- React 19
- Vite
- Tailwind CSS
- Express
- Node.js (`tsx`)
- Lucide React
- JSON File Storage

## Storage

LinguaLab stores user accounts, sessions, courses, lessons, vocabulary, exercises, and learning progress locally in `data/lingualab-store.json` (created automatically on startup).

Audio files (`public/audio/`) and course imagery (`src/assets/images/`) are stored locally.

No database, external translation API, AI service, or API keys are required.

## Installation

**Prerequisites:** Node.js (v20+ recommended)

1. Install dependencies:

   ```bash
   npm install --legacy-peer-deps
   ```

2. Run the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (or set `PORT` to use a different port, e.g. `PORT=3005`).

3. Optional scripts:

   ```bash
   npm run build   # Build the frontend into dist/
   npm run lint    # Run TypeScript type checking (tsc --noEmit)
   ```

## Project Structure

```text
lingualab/
├── server.ts
├── server/
│   ├── seedData.ts
│   └── store.ts
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── assets/images/
│   ├── components/
│   ├── lib/
│   └── shared/
├── public/audio/
├── data/
│   └── lingualab-store.json
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Learning Experience

The platform provides self-paced lessons, vocabulary practice, grammar exercises, interactive quizzes, and learning analytics using locally managed educational content.

Automatic speech recognition, AI tutoring, and external translation services are not required.

## Project Goal

To create an interactive language learning environment that demonstrates educational content management, quiz development, personalized learning progress, and browser-based learning tools.

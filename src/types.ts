export type Lang = 'fr' | 'en';

/** A piece of text written in both interface languages. */
export type L10n = { fr: string; en: string };

/** Reference to a place in the muṣḥaf, e.g. "112:3". */
export type AyahRef = `${number}:${number}`;

export type Example = {
  /** Arabic text, exactly as it appears in the muṣḥaf when `ref` is set. */
  ar: string;
  /** Learner-friendly transliteration. */
  tr?: string;
  /** When set, `ar` must be found verbatim in this verse (checked by tests). */
  ref?: AyahRef;
  /** Short explanation shown under the example. */
  note?: L10n;
  /** Audio clip id from public/audio/manifest.json. */
  audio?: string;
  /** Rule or tag used for colouring and quizzes. */
  tag?: string;
};

export type Block =
  | { kind: 'text'; title?: L10n; body: L10n }
  | { kind: 'tip'; body: L10n }
  | { kind: 'letters'; title?: L10n; letters: string[]; showForms?: boolean }
  | { kind: 'examples'; title?: L10n; items: Example[]; size?: 'md' | 'lg' }
  | { kind: 'syllables'; title?: L10n; rows: { ar: string; tr: string; audio?: string }[][] }
  | { kind: 'table'; title?: L10n; head: L10n[]; rows: (L10n | { ar: string })[][] }
  | { kind: 'surah'; surah: number };

export type Choice = { text: string; ar?: boolean };

export type Question = {
  id: string;
  prompt: L10n;
  /** Arabic shown large above the choices. */
  ar?: string;
  audio?: string;
  choices: (Choice | L10n)[];
  answer: number;
  explain?: L10n;
  /** Review key for generated questions (see src/lib/review.ts). */
  item?: string;
};

export type QuizSpec =
  | { kind: 'letters'; letters: string[]; count?: number }
  | { kind: 'syllables'; letters: string[]; vowels: ('a' | 'i' | 'u' | 'an' | 'in' | 'un' | 'sukun')[]; count?: number }
  | { kind: 'manual'; questions: Question[] }
  | { kind: 'mixed'; parts: QuizSpec[]; count?: number };

export type Lesson = {
  id: string;
  title: L10n;
  /** Arabic title or keyword shown as the lesson's emblem. */
  emblem: string;
  summary: L10n;
  blocks: Block[];
  quiz: QuizSpec;
  /** Minutes, roughly. */
  minutes: number;
};

export type Unit = {
  id: string;
  title: L10n;
  summary: L10n;
  lessons: Lesson[];
};

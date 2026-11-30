import { ALL_LETTERS, letter } from '../content/letters';
import { syllable, type Vowel } from '../content/syllables';
import { STRINGS } from '../i18n/strings';
import { format } from '../i18n';
import type { Choice, L10n, Question, QuizSpec } from '../types';
import { letterAudio } from './audioIds';

export type Rng = () => number;

/** Small deterministic PRNG so tests can pin a seed. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = <T,>(items: T[], rng: Rng): T => items[Math.floor(rng() * items.length)];

const both = (key: keyof typeof STRINGS.fr, vars?: Record<string, string>): L10n => ({
  fr: format(STRINGS.fr[key], vars, 'fr'),
  en: format(STRINGS.en[key], vars, 'en'),
});

/** Picks `n` distractors from `pool` (excluding `right`), topping up from `fallback`. */
function distractors<T>(right: T, pool: T[], fallback: T[], n: number, rng: Rng, key: (x: T) => string): T[] {
  const seen = new Set([key(right)]);
  const out: T[] = [];
  for (const x of [...shuffle(pool, rng), ...shuffle(fallback, rng)]) {
    if (out.length >= n) break;
    if (seen.has(key(x))) continue;
    seen.add(key(x));
    out.push(x);
  }
  return out;
}

export function letterQuestion(id: string, pool: string[], rng: Rng, n: number): Question {
  const l = letter(id);
  const all = ALL_LETTERS.map((x) => x.id);
  const others = distractors(id, pool, all, 3, rng, (x) => x).map(letter);
  const kind = pick(['name', 'fromName', 'sound'] as const, rng);
  if (kind === 'fromName') {
    return {
      id: `q${n}-${id}-from-name`,
      item: `letter:${id}`,
      prompt: both('quiz.prompt.letterFromName', { name: l.name }),
      audio: letterAudio(id),
      choices: [{ text: l.char, ar: true }, ...others.map((o) => ({ text: o.char, ar: true }))],
      answer: 0,
    };
  }
  if (kind === 'sound' && l.id !== 'alif') {
    const noAlif = (xs: typeof ALL_LETTERS) => xs.filter((x) => x.id !== 'alif');
    const sounds = distractors(l, noAlif(pool.map(letter)), noAlif(ALL_LETTERS), 3, rng, (x) => x.sound);
    return {
      id: `q${n}-${id}-sound`,
      item: `letter:${id}`,
      prompt: both('quiz.prompt.letterSound'),
      ar: l.char,
      audio: letterAudio(id),
      choices: [{ text: l.sound }, ...sounds.map((o) => ({ text: o.sound }))],
      answer: 0,
    };
  }
  return {
    id: `q${n}-${id}-name`,
    item: `letter:${id}`,
    prompt: both('quiz.prompt.letterName'),
    ar: l.char,
    audio: letterAudio(id),
    choices: [{ text: l.name }, ...others.map((o) => ({ text: o.name }))],
    answer: 0,
  };
}

export function syllableQuestion(id: string, vowels: Vowel[], pool: string[], rng: Rng, n: number): Question {
  const v = pick(vowels, rng);
  const right = syllable(id, v);
  // Distractors: same letter with other vowels first, then other letters with the same vowel.
  const sameLetter = (['a', 'i', 'u', 'an', 'in', 'un'] as Vowel[]).filter((x) => x !== v && vowels.includes(x)).map((x) => syllable(id, x));
  const sameVowel = pool.filter((x) => x !== id && x !== 'alif').map((x) => syllable(x, v));
  const extra = (['a', 'i', 'u'] as Vowel[]).filter((x) => x !== v).map((x) => syllable(id, x));
  const wrong = distractors(right, [...shuffle(sameLetter, rng), ...shuffle(sameVowel, rng)].slice(0, 6), extra, 3, rng, (x) => x.tr);
  return {
    id: `q${n}-${id}-${v}`,
    item: `syl:${id}:${v}`,
    prompt: both('quiz.prompt.syllable'),
    ar: right.ar,
    audio: right.audio,
    choices: [{ text: right.tr }, ...wrong.map((w) => ({ text: w.tr }))],
    answer: 0,
  };
}

function generate(spec: QuizSpec, rng: Rng): Question[] {
  switch (spec.kind) {
    case 'manual':
      return spec.questions;
    case 'letters': {
      const count = spec.count ?? spec.letters.length;
      const order = shuffle(spec.letters, rng);
      return Array.from({ length: count }, (_, i) => letterQuestion(order[i % order.length], spec.letters, rng, i));
    }
    case 'syllables': {
      const letters = spec.vowels.includes('sukun') ? spec.letters.filter((x) => x !== 'alif' && x !== 'hamza') : spec.letters;
      const count = spec.count ?? 8;
      const order = shuffle(letters, rng);
      return Array.from({ length: count }, (_, i) => syllableQuestion(order[i % order.length], spec.vowels, letters, rng, i));
    }
    case 'mixed': {
      const all = spec.parts.flatMap((p) => generate(p, rng));
      return shuffle(all, rng).slice(0, spec.count ?? all.length);
    }
  }
}

/** Shuffles the choices of a question and moves the answer index accordingly. */
export function shuffleChoices(q: Question, rng: Rng): Question {
  const order = shuffle(q.choices.map((_, i) => i), rng);
  return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) };
}

export function buildQuiz(spec: QuizSpec, rng: Rng = Math.random): Question[] {
  return generate(spec, rng).map((q) => shuffleChoices(q, rng));
}

export const isChoice = (c: Choice | L10n): c is Choice => 'text' in c;

/** All drill syllables that a quiz spec can ask about (for the audio manifest). */
export function quizSyllables(spec: QuizSpec): ReturnType<typeof syllable>[] {
  if (spec.kind === 'mixed') return spec.parts.flatMap(quizSyllables);
  if (spec.kind !== 'syllables') return [];
  const letters = spec.vowels.includes('sukun') ? spec.letters.filter((x) => x !== 'alif' && x !== 'hamza') : spec.letters;
  return letters.flatMap((l) => spec.vowels.map((v) => syllable(l, v)));
}

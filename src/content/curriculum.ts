import type { Lesson, Unit } from '../types';
import { unit1 } from './lessons/unit1-letters';
import { unit2 } from './lessons/unit2-joining';
import { unit3 } from './lessons/unit3-vowels';
import { unit4 } from './lessons/unit4-mushaf';
import { unit5 } from './lessons/unit5-tajwid';
import { unit6 } from './lessons/unit6-reading';

export const UNITS: Unit[] = [unit1, unit2, unit3, unit4, unit5, unit6];

export const LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);

const index = new Map(LESSONS.map((l, i) => [l.id, i]));

export function findLesson(id: string): { lesson: Lesson; unit: Unit; prev?: Lesson; next?: Lesson } | undefined {
  const i = index.get(id);
  if (i === undefined) return undefined;
  const lesson = LESSONS[i];
  const unit = UNITS.find((u) => u.lessons.includes(lesson))!;
  return { lesson, unit, prev: LESSONS[i - 1], next: LESSONS[i + 1] };
}

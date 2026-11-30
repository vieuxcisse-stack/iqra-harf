/**
 * Finds tajwīd rules in the Madinah muṣḥaf text (Ḥafṣ ʿan ʿĀṣim, KFGQPC encoding).
 *
 * The muṣḥaf already encodes most rules in its marks, which this reads directly:
 * - nūn with a sukūn ۡ = iẓhār; nūn with no mark = ikhfāʾ or idghām (decided by the next letter);
 *   a small mīm ۢ / ۭ = iqlāb.
 * - tanwīn written stacked (ً ٍ ٌ) = iẓhār; written staggered (ٗ ٖ ٞ) = ikhfāʾ or idghām.
 * - mīm with a sukūn = iẓhār shafawī; mīm with no mark = ikhfāʾ shafawī (before ب) or idghām (before م).
 * - the madd sign ٓ = a long madd (6 counts if a shadda or sukūn follows, else 4–5).
 *
 * It colours the letters that carry a rule. It does not cover every rule (e.g. natural madd,
 * rāʾ, or the name of Allah) and is meant as a reading aid, not an authority.
 */

export type Rule =
  | 'ghunna'
  | 'izhar'
  | 'idgham-g'
  | 'idgham-ng'
  | 'iqlab'
  | 'ikhfa'
  | 'ikhfa-shafawi'
  | 'idgham-shafawi'
  | 'izhar-shafawi'
  | 'qalqala'
  | 'madd-4'
  | 'madd-6'
  | 'silent';

export type Segment = { text: string; rule?: Rule };

const SUKUN = /[ْۡ]/;
const SHADDA = 'ّ';
const VOWEL = /[َُِ]/;
const TANWIN_STACKED = /[ًٌٍ]/;
const TANWIN_OPEN = /[ٖٗٞ]/;
const IQLAB_MARK = /[ۭۢ]/;
const MADDA = 'ٓ';
const SILENT_MARK = '۟'; // small high rounded zero: never pronounced

const THROAT = new Set(['ء', 'أ', 'إ', 'ؤ', 'ئ', 'ه', 'ع', 'ح', 'غ', 'خ']);
const IDGHAM_GHUNNA = new Set(['ي', 'ن', 'م', 'و']);
const IDGHAM_NO_GHUNNA = new Set(['ل', 'ر']);
const QALQALA = new Set(['ق', 'ط', 'ب', 'ج', 'د']);

/** A base letter and the marks that sit on it. */
type Cluster = { start: number; end: number; base: string; marks: string };

const isBase = (c: string) => /[ء-يٱۥۦ]/.test(c);

function clusters(text: string): Cluster[] {
  const out: Cluster[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (isBase(c)) out.push({ start: i, end: i + 1, base: c, marks: '' });
    else if (out.length && c !== ' ' && out[out.length - 1].end === i) {
      const last = out[out.length - 1];
      last.end = i + 1;
      last.marks += c;
    }
  }
  return out;
}

/** Letters that are written but not sounded when reading on: they are skipped to find "the next letter". */
function silentAfterTanwin(cl: Cluster) {
  return (cl.base === 'ا' || cl.base === 'ى') && !VOWEL.test(cl.marks) && !cl.marks.includes(MADDA);
}

function nextSounded(cs: Cluster[], i: number): Cluster | undefined {
  for (let j = i + 1; j < cs.length; j++) {
    if (silentAfterTanwin(cs[j]) || cs[j].marks.includes(SILENT_MARK)) continue;
    return cs[j];
  }
  return undefined;
}

function nunRule(next: Cluster | undefined, open: boolean): Rule | undefined {
  if (!next) return undefined;
  if (next.base === 'ب') return 'iqlab';
  if (THROAT.has(next.base) && !open) return 'izhar';
  if (IDGHAM_GHUNNA.has(next.base)) return 'idgham-g';
  if (IDGHAM_NO_GHUNNA.has(next.base)) return 'idgham-ng';
  if (open) return 'ikhfa';
  return undefined;
}

/** Rules found per cluster index. */
export function detect(text: string): Map<number, Rule> & { clusters: Cluster[] } {
  const cs = clusters(text);
  const found = new Map<number, Rule>() as Map<number, Rule> & { clusters: Cluster[] };
  found.clusters = cs;
  cs.forEach((cl, i) => {
    const m = cl.marks;
    const next = nextSounded(cs, i);

    if (m.includes(SILENT_MARK)) return void found.set(i, 'silent');

    // Lām of "al-" before a sun letter: written, not sounded.
    if (cl.base === 'ل' && m === '' && i > 0 && cs[i - 1].base === 'ٱ' && cs[i + 1]?.marks.includes(SHADDA)) {
      return void found.set(i, 'silent');
    }

    if ((cl.base === 'ن' || cl.base === 'م') && m.includes(SHADDA)) return void found.set(i, 'ghunna');

    if (m.includes(MADDA)) {
      const after = cs[i + 1];
      const lazim = after && (after.marks.includes(SHADDA) || SUKUN.test(after.marks)) && after.start === cl.end;
      return void found.set(i, lazim ? 'madd-6' : 'madd-4');
    }

    if (IQLAB_MARK.test(m) && (cl.base === 'ن' || TANWIN_STACKED.test(m) || VOWEL.test(m))) {
      if (cl.base === 'ن' || next?.base === 'ب') return void found.set(i, 'iqlab');
    }

    if (cl.base === 'ن' && !VOWEL.test(m) && !m.includes(SHADDA) && !TANWIN_STACKED.test(m)) {
      // Nūn sākin: sukūn written = iẓhār; no mark = assimilated or hidden.
      if (SUKUN.test(m)) return void found.set(i, 'izhar');
      const r = nunRule(next, true);
      if (r) found.set(i, r);
      return;
    }

    if (TANWIN_OPEN.test(m)) {
      const r = nunRule(next, true);
      if (r) found.set(i, r);
      return;
    }
    if (TANWIN_STACKED.test(m) && next) {
      if (THROAT.has(next.base)) found.set(i, 'izhar');
      return;
    }

    if (cl.base === 'م' && !VOWEL.test(m) && !m.includes(SHADDA)) {
      if (SUKUN.test(m)) return void (next && found.set(i, 'izhar-shafawi'));
      if (next?.base === 'ب') return void found.set(i, 'ikhfa-shafawi');
      if (next?.base === 'م') return void found.set(i, 'idgham-shafawi');
      return;
    }

    if (QALQALA.has(cl.base) && SUKUN.test(m)) return void found.set(i, 'qalqala');
  });

  // Stopping at the end of the verse: a final qalqala letter bounces.
  const last = cs[cs.length - 1];
  if (last && QALQALA.has(last.base) && !found.has(cs.length - 1)) found.set(cs.length - 1, 'qalqala');
  return found;
}

/** Splits a verse into plain and rule-coloured segments, keeping every character. */
export function annotate(text: string): Segment[] {
  const found = detect(text);
  const cs = found.clusters;
  const segs: Segment[] = [];
  let pos = 0;
  const push = (s: Segment) => {
    if (!s.text) return;
    const prev = segs[segs.length - 1];
    if (prev && prev.rule === s.rule) prev.text += s.text;
    else segs.push(s);
  };
  cs.forEach((cl, i) => {
    const rule = found.get(i);
    if (!rule) return;
    push({ text: text.slice(pos, cl.start) });
    push({ text: text.slice(cl.start, cl.end), rule });
    pos = cl.end;
  });
  push({ text: text.slice(pos) });
  return segs;
}

/** Rules that touch the characters [from, to) of the text. */
export function rulesIn(text: string, from: number, to: number): Set<Rule> {
  const found = detect(text);
  const out = new Set<Rule>();
  found.clusters.forEach((cl, i) => {
    const r = found.get(i);
    if (r && cl.start < to && cl.end > from) out.add(r);
  });
  return out;
}

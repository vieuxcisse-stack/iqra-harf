// Writes one small JSON file per surah for each verse translation the reader offers, so the
// app loads only the surah being read and the service worker can cache it for offline use.
//
//   public/data/translations/<edition>/<surah>.json  ->  ["verse 1", "verse 2", ...]
//
// Translations are copied verbatim. Never edit the output by hand.
//
// To swap a translation (for example once a licence is signed, or for a public-domain text):
// 1. Add or change an entry in EDITIONS below. `from` is either a quran-json language code, or a
//    path (relative to the repo root) to a JSON file shaped like [["1:1", "1:2", ...], ...]:
//    114 arrays of verse strings, in mushaf order.
// 2. Run `npm run quran:translations`.
// 3. Update TRANSLATIONS in src/content/translations.ts and docs/LICENSES.md.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const qj = join(root, 'node_modules', 'quran-json', 'dist');

const EDITIONS = {
  // Saheeh International, via quran-json (source: tanzil.net/trans/en.sahih).
  'en-sahih': { from: 'en' },
  // Muhammad Hamidullah, via quran-json (source: tanzil.net/trans/fr.hamidullah).
  'fr-hamidullah': { from: 'fr' },
  // Marmaduke Pickthall (1930, public domain), from fawazahmed0/quran-api's copy of
  // tanzil.net/trans/en.pickthall, converted by scripts/data/translations/README.md.
  'en-pickthall': { from: 'scripts/data/translations/en-pickthall.json' },
};

const AYAHS = JSON.parse(readFileSync(join(qj, 'quran.json'), 'utf8')).map((s) => s.total_verses);

function load(from) {
  if (/^[a-z]{2}$/.test(from)) {
    const data = JSON.parse(readFileSync(join(qj, `quran_${from}.json`), 'utf8'));
    return data.map((s) => s.verses.map((v) => v.translation));
  }
  return JSON.parse(readFileSync(join(root, from), 'utf8'));
}

for (const [id, { from }] of Object.entries(EDITIONS)) {
  const surahs = load(from);
  if (surahs.length !== 114) throw new Error(`${id}: expected 114 surahs, got ${surahs.length}`);
  surahs.forEach((verses, i) => {
    if (verses.length !== AYAHS[i]) throw new Error(`${id}: surah ${i + 1} has ${verses.length} verses, expected ${AYAHS[i]}`);
    verses.forEach((v, j) => {
      if (typeof v !== 'string' || !v.trim()) throw new Error(`${id}: ${i + 1}:${j + 1} is empty`);
    });
  });
  const out = join(root, 'public', 'data', 'translations', id);
  if (existsSync(out)) rmSync(out, { recursive: true });
  mkdirSync(out, { recursive: true });
  surahs.forEach((verses, i) => writeFileSync(join(out, `${i + 1}.json`), JSON.stringify(verses)));
  console.log(`Wrote ${id}: 114 surahs to public/data/translations/${id}/`);
}

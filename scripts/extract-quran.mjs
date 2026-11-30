// Extracts the Hafs ʿan ʿĀṣim Uthmani text (King Fahd Complex text, as distributed by
// QuranEnc through the `quran-json` package) into small per-surah JSON files that the
// app lazy-loads and the service worker caches.
//
// The Arabic text is copied verbatim. Never edit public/data/quran/*.json by hand.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'quran-json', 'dist');
const out = join(root, 'public', 'data', 'quran');
mkdirSync(out, { recursive: true });

const read = (p) => JSON.parse(readFileSync(join(src, p), 'utf8'));
const quran = read('quran.json');
const fr = read('chapters/fr/index.json');
const en = read('chapters/en/index.json');

const index = quran.map((s, i) => ({
  n: s.id,
  ar: s.name,
  tr: s.transliteration,
  fr: fr[i].translation,
  en: en[i].translation,
  type: s.type,
  ayahs: s.total_verses,
}));
writeFileSync(join(out, 'index.json'), JSON.stringify(index));
for (const s of quran) {
  writeFileSync(join(out, `${s.id}.json`), JSON.stringify(s.verses.map((v) => v.text)));
}
console.log(`Wrote ${quran.length} surahs to public/data/quran/`);

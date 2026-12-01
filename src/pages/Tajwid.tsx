import { Fragment, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useTitle } from '../lib/useTitle';
import { useSurahIndex, arabicNumber } from '../lib/quran';
import { resolveClip, useManifest } from '../lib/audio';
import { ayahAudio } from '../lib/audioIds';
import * as recitation from '../lib/recitation';
import { useRecitation } from '../lib/recitation';
import { RECITERS } from '../content/reciters';
import { RULE_CARDS, TIERS, type RuleCard, type RuleColour, type RuleExample, type Tier } from '../content/tajwidRules';
import { Reciter } from '../components/Reciter';
import { RuleFavourite } from '../components/Study';
import { DeckToggle } from '../components/Practice';
import { RichText } from '../components/RichText';
import { IconArrowR, IconMute, IconPause, IconPlay, IconX } from '../components/Icons';
import type { L10n } from '../types';

/** Lower-case, no accents, no ʿ ʾ apostrophes, hyphens or spaces; Arabic without its vowel marks. */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٟۖ-ۭـ'’ʿʾ\-\s]/g, '')
    .replace(/ٱ/g, 'ا')
    .toLowerCase();

const haystack = (c: RuleCard) =>
  fold([c.n, c.slug, c.ar, c.title.fr, c.title.en, ...c.terms].join(' '));
const HAY = new Map(RULE_CARDS.map((c) => [c.n, haystack(c)]));

const COLOUR_LABEL: Record<RuleColour, L10n> = {
  madd: { fr: 'Madd', en: 'Madd' },
  ikhfa: { fr: 'Ikhfāʾ', en: 'Ikhfāʾ' },
  ghunna: { fr: 'Ghunna', en: 'Ghunna' },
  qalqala: { fr: 'Qalqala', en: 'Qalqala' },
  silent: { fr: 'Non prononcé', en: 'Not pronounced' },
  idgham: { fr: 'Idghām', en: 'Idghām' },
  iqlab: { fr: 'Iqlāb', en: 'Iqlāb' },
  izhar: { fr: 'Iẓhār', en: 'Iẓhār' },
  heavy: { fr: 'Épais', en: 'Heavy' },
};

/** French typography: a no-break space before : ; ! ? » and after «, so they never start a line. */
export const nbsp = (s: string, lang: 'fr' | 'en') =>
  lang === 'fr' ? s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : s;

const parseTier = (v: string | null): Tier | null => (v === '1' || v === '2' || v === '3' ? (Number(v) as Tier) : null);

export function TajwidPage() {
  const { t: tr, l: lr, lang } = useI18n();
  const t: typeof tr = (k, v) => nbsp(tr(k, v), lang);
  const l = (x: L10n) => nbsp(lr(x), lang);
  useTitle(t('tajwid.title'));
  const [params, setParams] = useSearchParams();
  const tier = parseTier(params.get('tier'));
  const q = params.get('q') ?? '';
  const { hash } = useLocation();

  const update = (next: { tier?: Tier | null; q?: string }) => {
    const p = new URLSearchParams(params);
    const nt = next.tier === undefined ? tier : next.tier;
    const nq = next.q === undefined ? q : next.q;
    if (nt) p.set('tier', String(nt));
    else p.delete('tier');
    if (nq) p.set('q', nq);
    else p.delete('q');
    setParams(p, { replace: true, preventScrollReset: true });
  };

  const matches = useMemo(() => {
    // Every word typed must appear somewhere in the card's names or terms.
    const words = q.split(/\s+/).map(fold).filter(Boolean);
    return RULE_CARDS.filter((c) => words.every((w) => HAY.get(c.n)!.includes(w)));
  }, [q]);
  const shown = matches.filter((c) => !tier || c.tier === tier);
  const countFor = (x: Tier | null) => matches.filter((c) => !x || c.tier === x).length;

  // /tajwid#ikhfa (from the reader's legend) scrolls to that card and focuses its title.
  const jumped = useRef('');
  useEffect(() => {
    const slug = decodeURIComponent(hash.slice(1));
    if (!slug || jumped.current === slug) return;
    const card = RULE_CARDS.find((c) => c.slug === slug);
    if (!card) return;
    if ((tier && card.tier !== tier) || !shown.includes(card)) return update({ tier: null, q: '' });
    jumped.current = slug;
    requestAnimationFrame(() => {
      const el = document.getElementById(slug);
      if (!el) return;
      el.scrollIntoView({ block: 'start' });
      el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
    });
  }, [hash, shown]);

  const groups = TIERS.filter((g) => !tier || g.tier === tier)
    .map((g) => ({ ...g, cards: shown.filter((c) => c.tier === g.tier) }))
    .filter((g) => g.cards.length);

  return (
    <div className="container rules-page">
      <header className="rules-head">
        <h1>{t('tajwid.title')}</h1>
        <p className="rules-intro">{t('tajwid.intro')}</p>
        <Reciter names={[RECITERS.kfgqpc]} />
      </header>

      <div className="rules-tools">
        <div className="rules-search">
          <input
            className="search"
            type="search"
            placeholder={t('tajwid.search')}
            aria-label={t('tajwid.search')}
            value={q}
            onChange={(e) => update({ q: e.target.value })}
          />
        </div>
        <div className="chips rules-tiers" role="group" aria-label={t('tajwid.filter')}>
          {([null, 1, 2, 3] as const).map((x) => (
            <button key={x ?? 'all'} type="button" className="chip" aria-pressed={tier === x} onClick={() => update({ tier: x })}>
              {x ? l(TIERS[x - 1].title) : t('tajwid.all')}
              <span className="chip-count">{countFor(x)}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {t('tajwid.count', { n: shown.length })}
        </p>
      </div>

      {groups.length === 0 ? (
        <div className="card rules-empty">
          <p>{t('tajwid.empty', { q })}</p>
          <button type="button" className="btn secondary" onClick={() => update({ q: '', tier: null })}>
            <IconX /> {t('tajwid.clear')}
          </button>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.tier} className="rules-tier" aria-labelledby={`tier-${g.tier}`}>
            <div className="rules-tier-head">
              <h2 id={`tier-${g.tier}`}>{l(g.title)}</h2>
              <p className="muted">
                {l(g.summary)} <span className="tier-range">{t('tajwid.range', { a: g.tier === 1 ? 1 : g.tier === 2 ? 11 : 19, b: g.tier === 1 ? 10 : g.tier === 2 ? 18 : 26 })}</span>
              </p>
            </div>
            <ol className="rule-list">
              {g.cards.map((c) => (
                <li key={c.n}>
                  <RuleCardView card={c} other={lang === 'fr' ? 'en' : 'fr'} />
                </li>
              ))}
            </ol>
          </section>
        ))
      )}

      <p className="rules-review muted">{t('tajwid.review')}</p>
    </div>
  );
}

function RuleCardView({ card: c, other }: { card: RuleCard; other: 'fr' | 'en' }) {
  const { t: tr, l: lr, lang } = useI18n();
  const t: typeof tr = (k, v) => nbsp(tr(k, v), lang);
  const l = (x: L10n) => nbsp(lr(x), lang);
  const tierName = l(TIERS[c.tier - 1].title);
  // Examples marked joinNext run on into the next verse: render each such pair as one row.
  const rows: RuleExample[][] = [];
  c.examples.forEach((e, i) => (i > 0 && c.examples[i - 1].joinNext ? rows[rows.length - 1].push(e) : rows.push([e])));

  return (
    <article className="rule-card" id={c.slug} data-colour={c.colour} aria-labelledby={`${c.slug}-title`}>
      <header className="rule-top">
        <span className="rule-n tabular" aria-hidden="true">{c.n}</span>
        <div className="rule-names">
          <h3 id={`${c.slug}-title`} tabIndex={-1}>
            <span className="sr-only">{t('tajwid.cardN', { n: c.n })} </span>
            {l(c.title)}
          </h3>
          <p className="rule-other" lang={other}>{c.title[other]}</p>
        </div>
        <p className="rule-ar ar" lang="ar" translate="no">{c.ar}</p>
        <RuleFavourite slug={c.slug} title={lr(c.title)} />
      </header>

      <ul className="rule-meta" aria-label={t('tajwid.about')}>
        <li className="badge">{tierName}</li>
        <li className="badge hold">{l(c.hold)}</li>
        {c.colour && (
          <li className="badge colour">
            <span className="rule-swatch" aria-hidden="true" />
            {t('tajwid.colour', { name: l(COLOUR_LABEL[c.colour]) })}
          </li>
        )}
        <li className="deck-li">
          <DeckToggle slug={c.slug} title={lr(c.title)} />
        </li>
      </ul>

      <div className="rule-body">
        <figure className="rule-cue">
          <p className="cue-glyph ar" lang="ar" translate="no">{c.cue.ar}</p>
          <figcaption>
            <span className="cue-label">{t('tajwid.cue')}</span> <RichText text={l(c.cue.text)} />
          </figcaption>
        </figure>
        <div className="rule-text">
          <p className="rule-rule">
            <RichText text={l(c.rule)} />
          </p>
          {c.list && (
            <dl className="rule-list-items">
              {c.list.map((it, i) => (
                <div key={i} className={!it.ar ? 'plain' : it.ar.length > 4 ? 'wide' : 'has-ar'}>
                  {it.ar && (
                    <dt className="ar" lang="ar" translate="no">
                      {/^[ۖ-ۭ]$/.test(it.ar) ? `◌${it.ar}` : it.ar}
                    </dt>
                  )}
                  <dd>
                    <RichText text={l(it.text)} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {c.more && (
            <p className="rule-more">
              <RichText text={l(c.more)} />
            </p>
          )}
        </div>
      </div>

      <div className="rule-examples">
        <h4>{t('tajwid.examples')}</h4>
        <ul>
          {rows.map((row) => (
            <ExampleRow key={row[0].ref + row[0].ar} row={row} />
          ))}
        </ul>
      </div>
    </article>
  );
}

function ExampleRow({ row }: { row: RuleExample[] }) {
  const { t: tr, l: lr, lang } = useI18n();
  const t: typeof tr = (k, v) => nbsp(tr(k, v), lang);
  const l = (x: L10n) => nbsp(lr(x), lang);
  const first = row[0];
  const last = row[row.length - 1];
  const [s, a] = first.ref.split(':').map(Number);
  const index = useSurahIndex();
  const info = index.data?.find((x) => x.n === s);
  const m = useManifest();
  const rec = useRecitation();
  const ok = !!resolveClip(m, ayahAudio(first.ref));
  const here = rec && rec.surah === s && rec.ayah === a && !rec.finished;
  const sounding = !!here && rec!.playing;
  const refText = row.length > 1 ? `${s}:${a}-${last.ref.split(':')[1]}` : `${s}:${a}`;
  const label = sounding ? t('read.pause') : t('tajwid.listen', { ref: refText });
  const title = ok ? `${label} · ${l(RECITERS.kfgqpc)}` : t('audio.missing');

  return (
    <li className="rule-example">
      <p className="ex-ar ar" lang="ar" translate="no">
        {row.map((e, i) => (
          <Fragment key={i}>
            {e.ar}
            {i < row.length - 1 && (
              <span className="ex-mark" aria-hidden="true">
                {' '}
                {arabicNumber(Number(e.ref.split(':')[1]))}{' '}
              </span>
            )}
          </Fragment>
        ))}
      </p>
      <p className="ex-tr">{first.tr}</p>
      {first.note && (
        <p className="ex-note">
          <RichText text={l(first.note)} />
        </p>
      )}
      <p className="ex-ref tabular">
        {info ? `${info.tr} ` : ''}
        <bdi dir="ltr">{refText}</bdi>
      </p>
      <div className="ex-foot">
          <button
            type="button"
            className={`play ${sounding ? 'playing' : ''}`}
            disabled={!ok}
            aria-label={title}
            title={title}
            onClick={() => (sounding ? recitation.pause() : here ? void recitation.resume() : void recitation.start(s, a, 'single', info?.ayahs))}
          >
            {!ok ? <IconMute /> : sounding ? <IconPause /> : <IconPlay />}
          </button>
          <Link className="btn secondary see" to={`/lire/${s}?v=${a}`} aria-label={t('tajwid.seeLabel', { ref: refText, name: info?.tr ?? '' })}>
            {t('tajwid.see')} <IconArrowR />
          </Link>
      </div>
    </li>
  );
}

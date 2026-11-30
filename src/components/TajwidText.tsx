import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CARD_FOR_RULE } from '../content/tajwidRules';
import { annotate, type Rule } from '../lib/tajwid';
import { useI18n } from '../i18n';
import type { L10n } from '../types';

/** Rules shown in colour. Clear pronunciation (iẓhār) is the default, so it stays uncoloured. */
export const SHOWN: Rule[] = ['ghunna', 'idgham-g', 'idgham-ng', 'iqlab', 'ikhfa', 'ikhfa-shafawi', 'idgham-shafawi', 'qalqala', 'madd-4', 'madd-6', 'silent'];

export const RULE_LABEL: Record<Rule, L10n> = {
  ghunna: { fr: 'Ghunna (2 temps)', en: 'Ghunna (2 counts)' },
  izhar: { fr: 'Iẓhār', en: 'Iẓhār' },
  'izhar-shafawi': { fr: 'Iẓhār shafawī', en: 'Iẓhār shafawī' },
  'idgham-g': { fr: 'Idghām avec ghunna', en: 'Idghām with ghunna' },
  'idgham-ng': { fr: 'Idghām sans ghunna', en: 'Idghām without ghunna' },
  'idgham-shafawi': { fr: 'Idghām shafawī', en: 'Idghām shafawī' },
  iqlab: { fr: 'Iqlāb', en: 'Iqlāb' },
  ikhfa: { fr: 'Ikhfāʾ', en: 'Ikhfāʾ' },
  'ikhfa-shafawi': { fr: 'Ikhfāʾ shafawī', en: 'Ikhfāʾ shafawī' },
  qalqala: { fr: 'Qalqala', en: 'Qalqala' },
  'madd-4': { fr: 'Madd 4–5 temps', en: 'Madd 4–5 counts' },
  'madd-6': { fr: 'Madd 6 temps', en: 'Madd 6 counts' },
  silent: { fr: 'Non prononcé', en: 'Not pronounced' },
};

/** Arabic text with the letters that carry a rule coloured. `only` limits colouring to some rules. */
export function TajwidText({ text, only }: { text: string; only?: Rule[] }) {
  const { l } = useI18n();
  const segs = useMemo(() => annotate(text), [text]);
  const show = only ?? SHOWN;
  return (
    <>
      {segs.map((s, i) =>
        s.rule && show.includes(s.rule) ? (
          <span key={i} className="tj" data-rule={s.rule} title={l(RULE_LABEL[s.rule])}>
            {s.text}
          </span>
        ) : (
          s.text
        ),
      )}
    </>
  );
}

/** The colour key. With `linked`, each rule opens its card in the tajwīd rules library. */
export function TajwidLegend({ linked }: { linked?: boolean }) {
  const { l } = useI18n();
  const rules: Rule[] = ['ghunna', 'ikhfa', 'idgham-g', 'idgham-ng', 'iqlab', 'qalqala', 'madd-4', 'madd-6', 'silent'];
  return (
    <ul className="legend">
      {rules.map((r) => (
        <li key={r}>
          {linked ? (
            <Link to={`/tajwid#${CARD_FOR_RULE[r]}`}>
              <span className="swatch" data-rule={r} aria-hidden="true" />
              {l(RULE_LABEL[r])}
            </Link>
          ) : (
            <>
              <span className="swatch" data-rule={r} aria-hidden="true" />
              {l(RULE_LABEL[r])}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

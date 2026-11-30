import { useI18n } from '../i18n';
import { letter } from '../content/letters';
import { exampleAudio } from '../lib/audioIds';
import type { Block, L10n } from '../types';
import { AudioButton } from './AudioButton';
import { IconBulb } from './Icons';
import { LetterRow } from './LetterCard';
import { SurahText } from './SurahText';
import { useAudio } from '../lib/audio';
import { TajwidText } from './TajwidText';
import { annotate, type Rule } from '../lib/tajwid';
import { reciterOf } from '../content/reciters';
import { Reciter } from './Reciter';
import { RichText } from './RichText';

const DETECTABLE: Rule[] = ['ghunna', 'idgham-g', 'idgham-ng', 'iqlab', 'ikhfa', 'ikhfa-shafawi', 'idgham-shafawi', 'izhar', 'izhar-shafawi', 'qalqala', 'madd-6'];
const hasRule = (ar: string, r: Rule) => annotate(ar).some((s) => s.rule === r);

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split('\n\n').map((p, i) => (
        <p key={i}>
          <RichText text={p} />
        </p>
      ))}
    </>
  );
}

/** "Recitation: …" under a block, once per reciter whose audio the block uses. */
function ReciterNote({ ids }: { ids: (string | undefined)[] }) {
  return <Reciter names={ids.map(reciterOf).filter((r): r is L10n => r !== null)} />;
}

function Syllable({ ar, tr, audio }: { ar: string; tr: string; audio?: string }) {
  const { playing, toggle } = useAudio(audio);
  return (
    <button type="button" className="syl" onClick={toggle} aria-pressed={playing}>
      <span className="ar" lang="ar">{ar}</span>
      <small>{tr}</small>
    </button>
  );
}

export function BlockView({ block }: { block: Block }) {
  const { l } = useI18n();
  const title = 'title' in block && block.title ? <h2>{l(block.title)}</h2> : null;
  switch (block.kind) {
    case 'text':
      return (
        <section className="block">
          {title}
          <Paragraphs text={l(block.body)} />
        </section>
      );
    case 'tip':
      return (
        <div className="block tip" role="note">
          <IconBulb />
          <p>
            <RichText text={l(block.body)} />
          </p>
        </div>
      );
    case 'letters':
      return (
        <section className="block">
          {title}
          <div className="letter-wide">
            {block.letters.map((id) => (
              <LetterRow key={id} l={letter(id)} showForms={block.showForms} />
            ))}
          </div>
        </section>
      );
    case 'syllables':
      return (
        <section className="block">
          {title}
          <div className="syllables">
            {block.rows.map((row, i) => (
              <div className="syl-row" key={i}>
                {row.map((c) => (
                  <Syllable key={c.ar} {...c} />
                ))}
              </div>
            ))}
          </div>
          <ReciterNote ids={block.rows.flat().map((c) => c.audio)} />
        </section>
      );
    case 'examples':
      return (
        <section className="block">
          {title}
          <div className={`examples ${block.size ?? 'md'}`}>
            {block.items.map((e, i) => (
              <div className="example" data-tag={e.tag} key={i}>
                {e.tag && DETECTABLE.includes(e.tag as Rule) && hasRule(e.ar, e.tag as Rule) ? (
                  <span className="ar exact" lang="ar">
                    <TajwidText text={e.ar} only={[e.tag as Rule]} />
                  </span>
                ) : (
                  <span className="ar" lang="ar">{e.ar}</span>
                )}
                <div className="row">
                  <span>
                    {e.tr && <span className="tr">{e.tr}</span>}
                    {e.ref && <span className="ref"> · {e.ref}</span>}
                  </span>
                  <AudioButton id={exampleAudio(e)} />
                </div>
                {e.note && (
                  <p className="note">
                    <RichText text={l(e.note)} />
                  </p>
                )}
              </div>
            ))}
          </div>
          <ReciterNote ids={block.items.map(exampleAudio)} />
        </section>
      );
    case 'table':
      return (
        <section className="block">
          {title}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {block.head.map((h, i) => (
                    <th key={i}>{l(h)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((c, j) =>
                      'ar' in c ? (
                        <td key={j} className="ar" lang="ar">{c.ar}</td>
                      ) : (
                        <td key={j}>{l(c)}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    case 'surah':
      return (
        <section className="block">
          <SurahText n={block.surah} />
        </section>
      );
  }
}


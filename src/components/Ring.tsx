import { useEffect, useState, type ReactNode } from 'react';

/** Progress ring: fills from empty on mount. `label` is the visible centre, `title` the text for screen readers. */
export function Ring({ value, max, size = 48, stroke = 5, label, title }: { value: number; max: number; size?: number; stroke?: number; label?: ReactNode; title: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target = max > 0 ? Math.min(1, value / max) : 0;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  return (
    <span className="ring" role="img" aria-label={title} style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle className="track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle className="fill" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - shown)} />
      </svg>
      {label !== undefined && <span className="label" aria-hidden="true">{label}</span>}
    </span>
  );
}

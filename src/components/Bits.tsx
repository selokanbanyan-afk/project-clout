// ─────────────────────────────────────────────────────────────
// SMALL SHARED PIECES used across panels:
//   <Stat icon="fan" value="58–138" label="Fans" />   the icon language
//   <LockOverlay why="Rising" />   THE locked look: greyed layer, centred lock
//   <Locked />                      a small inline lock (tabs, tight rows)
//   <Portrait />                    forward-facing portrait placeholder
//   <AffinityDots value={3} />      ●●● native, ●● good, ● weak (SD 4.4)
//   <KindTag kind="hater" />        fan / hater / bot label: ONLY where the
//                                   distinction matters (moderation)
//   <Chip>Rising+</Chip>            a small tag
//   <Segmented …/>                  pick one of a few options
//   <Open>Where pets are bought</Open>   an OPEN design question,
//                                   collapsed to a tag; click to read
//
// ICON LANGUAGE (placeholders, see Icon.tsx):
//   fan 🙂 · hater 🙁 · heart ♥ likes · viral ⚡ · heat 🔥 · slot ◷
//   money $ · lock · views 👁 · star ★
// ─────────────────────────────────────────────────────────────

import { DEV_TOOLS } from '../app/devTools';
import type { ReactNode } from 'react';
import type { CommentKind } from '../data/comments';
import { AFFINITY_LABEL } from '../data/niches';
import { Icon, type IconName } from './Icon';
import './Bits.css';
import { tx } from '../text/language';

/** One value in the icon language. `label` becomes the tooltip and the screen-reader name. */
export function Stat({ icon, value, label, tone, size = 'normal' }: { icon: IconName; value: ReactNode; label: string; tone?: 'good' | 'bad' | 'muted'; size?: 'normal' | 'big' }) {
  return (
    <span className={`stat stat--${size} ${tone ? `stat--${tone}` : ''}`} title={label} aria-label={`${label}: ${typeof value === 'string' || typeof value === 'number' ? value : ''}`}>
      <Icon name={icon} size={size === 'big' ? 18 : 14} />
      <span className="stat__value">{value}</span>
    </span>
  );
}

/** A lock badge. Put the reason in `why`: it shows on hover and in detail views, never as body text. */
export function Locked({ why }: { why?: string }) {
  return (
    <span className="locked" title={why ? `${tx('Locked', 'Terkunci')} · ${why}` : tx('Locked', 'Terkunci')} aria-label={why ? `${tx('Locked', 'Terkunci')}: ${why}` : tx('Locked', 'Terkunci')}>
      <Icon name="lock" size={13} />
    </span>
  );
}

/**
 * LOCK OVERLAY: the standard locked look. A muted layer over the
 * whole item with a lock in the centre and a short requirement under
 * it. The parent needs `position: relative` (class "lockable"); the
 * overlay never changes the item's size or layout. Clicks pass
 * through, so the item can still open its details.
 */
export function LockOverlay({ why, compact = false }: { why?: string; compact?: boolean }) {
  return (
    <span className={`lock-overlay ${compact ? 'lock-overlay--compact' : ''}`} aria-label={why ? `${tx('Locked', 'Terkunci')}: ${why}` : tx('Locked', 'Terkunci')} title={why ? `${tx('Locked', 'Terkunci')} · ${why}` : tx('Locked', 'Terkunci')}>
      <Icon name="lock" size={compact ? 14 : 20} />
      {why && <span className="lock-overlay__why">{why}</span>}
    </span>
  );
}

/** Forward-facing 2D portrait placeholder (head and shoulders). */
export function Portrait({ size = 64, label }: { size?: number; label?: string }) {
  return (
    <span className="portrait" style={{ width: size, height: size }} aria-label={label ?? tx('Portrait', 'Potret')} role="img">
      <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <circle cx="20" cy="15" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 38 C9 27 31 27 32 38" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M17 15 H17.01 M23 15 H23.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function AffinityDots({ value }: { value: 1 | 2 | 3 }) {
  return (
    <span className="affinity" title={`${tx('Fits your niche', 'Cocok dengan niche-mu')}: ${AFFINITY_LABEL[value]}`} aria-label={`${tx('Fits your niche', 'Cocok dengan niche-mu')}: ${AFFINITY_LABEL[value]}`}>
      {'●'.repeat(value)}
      <span className="affinity__empty">{'●'.repeat(3 - value)}</span>
    </span>
  );
}

export function KindTag({ kind }: { kind: CommentKind }) {
  return <span className={`kind-tag kind-tag--${kind}`}>{kind}</span>;
}

export function Chip({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'dark' | 'warn' }) {
  return <span className={`chip chip--${tone}`}>{children}</span>;
}

/** An undecided design question. Shown as a small OPEN tag; clicking it reveals the question. */
export function Open({ children }: { children: ReactNode }) {
  // A note for the team, not the player (app/devTools.ts).
  if (!DEV_TOOLS) return null;
  return (
    <details className="open-note">
      <summary>OPEN</summary>
      <span>{children}</span>
    </details>
  );
}

type SegmentedProps<T extends string> = {
  label: string;
  options: { value: T; label: string; disabled?: boolean; title?: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          disabled={o.disabled}
          title={o.title}
          className={`segmented__option ${o.value === value ? 'is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

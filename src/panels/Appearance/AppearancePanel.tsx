// ─────────────────────────────────────────────────────────────
// APPEARANCE (M9, S3 + S6): the theme and the background motion.
//
// Choosing a card PREVIEWS that theme on everything, this panel
// included. Apply keeps it; Cancel, the close button or leaving the
// panel puts the old theme back. Previewing changes nothing in the
// game: no time passes and nothing is saved until Apply.
// All ten themes are open from the start (S4, acquisition, is
// deferred). The choice is stored with settings, outside the save.
// ─────────────────────────────────────────────────────────────

import { useEffect } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { MOTION_OPTIONS, THEMES, applyTheme, cancelPreview, previewTheme, setMotion, useUiSettings } from '../../app/uiSettings';
import { useGameState } from '../../app/useGameState';
import { getFollowers } from '../../game/selectors';
import { formatCompact } from '../../utils/format';

export function AppearancePanel({ onOpen, onClose }: PanelProps) {
  const { theme, preview, motion } = useUiSettings();
  const { player } = useGameState();
  const followers = formatCompact(getFollowers(player));
  // Leaving the panel any way at all drops an un-applied preview.
  useEffect(() => () => cancelPreview(), []);
  const previewName = THEMES.find((t) => t.id === preview)?.name;

  const TH_CLASS: Record<string, string> = { light: 'th-light', dark: 'th-dark', nebula: 'th-nebula', 'netspace-classic': 'th-net th-classic', 'sugar-gloss-classic': 'th-sugar th-classic', 'cyber-sigil': 'th-sigil', 'sugar-gloss': 'th-sugar', 'night-terminal': 'th-term', nostalgic: 'th-nostalgic', aero: 'th-aero', metro: 'th-metro', crimson: 'th-crimson' };

  // Markup and classes are the design boards' Appearance panel (styles/e2.css).
  return (
    <>
      <div className="tgrid" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => {
          const showing = (preview ?? theme) === t.id;
          return (
            <button key={t.id} type="button" role="radio" aria-checked={showing} className={`tcard thscope ${TH_CLASS[t.id]} ${showing ? 'sel' : ''}`} onClick={() => previewTheme(t.id)}>
              <span className="tprev"><i className="w" /><i className="n">{followers}</i><i className="s" /></span>
              <span className="nm">{t.name}<span className="pick">{theme === t.id ? 'IN USE' : 'PREVIEW'}</span></span>
              <span className="ds">{t.note}</span>
            </button>
          );
        })}
      </div>

      <div className="setrow">
        <span><b>Background motion</b><br /><span className="mu">{MOTION_OPTIONS.find((m) => m.id === motion)?.note}</span></span>
        <span className="seg" role="radiogroup" aria-label="Background motion">
          {MOTION_OPTIONS.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={motion === m.id} className={`segb ${motion === m.id ? 'on' : ''}`} onClick={() => setMotion(m.id)}>{m.name}</button>
          ))}
        </span>
      </div>

      <div className="applybar">
        <span className="txt">{previewName ? <>Previewing <span className="pvname">{previewName}</span>. Nothing changes until you apply.</> : 'Pick a theme to preview it on the whole screen.'}</span>
        <button type="button" className="btn sm" onClick={() => { cancelPreview(); (onClose ?? (() => onOpen(null)))(); }}>Cancel</button>
        {/* Apply becomes the primary only once another theme is previewed. */}
        <button type="button" className={`btn sm ${preview ? 'pri' : 'off'}`} disabled={!preview} onClick={() => { applyTheme(); (onClose ?? (() => onOpen(null)))(); }}>Apply</button>
      </div>
    </>
  );
}

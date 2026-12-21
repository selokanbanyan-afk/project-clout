// ─────────────────────────────────────────────────────────────
// TEAM ROSTER PREVIEW (v0.8 Team pass): a review page, not part of
// the game. Each staff tier is one row of people, standing, with the
// face the Team screen shows, their name, roles and note. Hover a
// card for what they wear. Change the looks in src/data/staffRoster.ts.
// ─────────────────────────────────────────────────────────────

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import './team-roster.css';
import { PersonFigure, PersonPic } from '../src/character/PersonPic';
import { STAFF_TIER_OPENS } from '../src/config/economyConfig';
import { findClothing } from '../src/data/clothing';
import { STAFF_ROSTER } from '../src/data/staffRoster';

const scale = Math.max(1, Math.round(Number(new URLSearchParams(location.search).get('scale')) || 2));

const TIER_LOOK: Record<number, string> = {
  1: 'Bland: basics, natural hair, no accessories',
  2: 'A bit of personality: one accent piece',
  3: 'Clear style: statement layers, dyed hair, accessories',
  4: 'Striking: big silhouettes, sparkle, unusual hair, lots of extras',
};

function Roster() {
  return (
    <main className="tr">
      <header className="tr__head">
        <h1>Team roster</h1>
        <span>{STAFF_ROSTER.length} people · data/staffRoster.ts</span>
      </header>
      {([1, 2, 3, 4] as const).map((tier) => (
        <section key={tier} className={`tr-tier tr-tier--t${tier}`}>
          <h2>Tier {tier} <small>from {STAFF_TIER_OPENS[tier]} · {TIER_LOOK[tier]}</small></h2>
          <div className="tr-row">
            {STAFF_ROSTER.filter((p) => p.tier === tier).map((p) => (
              <article key={p.id} className="tr-card" title={p.wear.map((id) => findClothing(id)?.name ?? `?? ${id}`).join('\n')}>
                <span className="tr-card__figure"><PersonFigure id={p.id} scale={scale} /></span>
                <span className="tr-card__id">
                  <span className="tr-card__face"><PersonPic id={p.id} large /></span>
                  <span>
                    <strong>{p.name}</strong>
                    <span className="tr-card__roles">{p.roles.map((r) => <b key={r}>{r}</b>)}</span>
                  </span>
                </span>
                <q>{p.note}</q>
                <code>{p.id}</code>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><Roster /></StrictMode>);

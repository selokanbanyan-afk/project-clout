// ─────────────────────────────────────────────────────────────
// DISCOVER (M11 S2): search over creators the player has met,
// People you may know, and creators by niche (the player's first).
// Search is the only typing in Flaunt.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { NICHES } from '../../data/niches';
import { creatorsInNiche, peopleYouMayKnow, searchKnown } from '../../game/socialView';
import { FollowButton, PersonRow } from './socialBits';

export function Discover({ onOpenCreator }: { onOpenCreator: (id: string) => void }) {
  const state = useGameState();
  const [q, setQ] = useState('');
  const pymk = peopleYouMayKnow(state);
  const niches = [state.player.niche, ...NICHES.map((n) => n.id).filter((n) => n !== state.player.niche)];

  return (
    <>
      <label className="search">
        <Icon name="search" size={16} />
        <input className="search__input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search creators you know" aria-label="Search creators you know" />
      </label>

      {q.trim() ? (
        <>
          <p className="search-note">Search finds creators you've met: in your feed, who follow you, or who you follow.</p>
          <div className="card people">
            {searchKnown(state, q).map((c) => <PersonRow key={c.id} state={state} id={c.id} onOpen={onOpenCreator} />)}
            {!searchKnown(state, q).length && <p className="search-note" style={{ padding: 12 }}>Nobody you know matches “{q}”.</p>}
          </div>
        </>
      ) : (
        <>
          {pymk.length > 0 && (
            <>
              <div className="sec-head"><h3>People you may know</h3></div>
              <div className="pymk">
                {pymk.map(({ id, why }) => (
                  <div key={id} className="card pymk__card">
                    <button type="button" className="pymk__who" onClick={() => onOpenCreator(id)}>
                      <PersonPic id={id} />
                      <span className="handle">{findCreator(id)?.handle}</span>
                    </button>
                    <span className="pymk__why">{why}</span>
                    <FollowButton state={state} id={id} />
                  </div>
                ))}
              </div>
            </>
          )}
          {niches.map((niche) => {
            const list = creatorsInNiche(state, niche);
            if (!list.length) return null;
            return (
              <section key={niche} className="stack-sec">
                <div className="sec-head"><h3>In {niche}</h3>{niche === state.player.niche && <p>Your niche</p>}</div>
                <div className="card people">
                  {list.map((c) => <PersonRow key={c.id} state={state} id={c.id} onOpen={onOpenCreator} />)}
                </div>
              </section>
            );
          })}
        </>
      )}
    </>
  );
}

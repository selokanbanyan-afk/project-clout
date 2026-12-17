// ─────────────────────────────────────────────────────────────
// RELATIONSHIP PANEL (M11 S2): what only the player knows about a
// person. The phone shows what Flaunt shows everyone; this panel
// shows the private side: role, bond, stance, things to do (with
// odds in words, never percentages), what they think right now, and
// shared history.
// Three forms, chosen by the stylesheet (social.css): a column
// beside the phone from 1000 px wide, a bottom sheet on phones and
// tablet portrait, a sheet from the right in phone landscape.
// It is drawn into the game grid (a portal), outside the Flaunt
// window, so it can sit beside it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useGameState } from '../../app/useGameState';
import { Icon } from '../../components/Icon';
import { Gender } from '../../components/GenderIcon';
import { personBody } from '../../data/people';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { creatorFollowers } from '../../game/feed';
import { requestCollab } from '../../game/flaunt';
import { askOfficial, breakUp, goPublic, hangoutDecline, officialOdds, romanceOf } from '../../game/hangouts';
import { askConfirm } from '../../components/ConfirmDialog';
import { ODDS_LINES, ODDS_WORDS } from '../../data/socialLines';
import { relationshipOf } from '../../game/socialView';
import { BondBar, TierChip, bondTone } from './socialBits';

type Props = {
  id: string; open: boolean; hidden?: boolean;
  /** Sliding away (the host keeps it on screen until the slide ends). */
  closing?: boolean;
  onClose: () => void; onOpenThread: (id: string) => void; onHangout: (id: string) => void;
};

export function RelPanel({ id, open, hidden = false, closing = false, onClose, onOpenThread, onHangout }: Props) {
  const state = useGameState();
  const bar = useRef<HTMLElement>(null);
  const host = typeof document !== 'undefined' ? document.querySelector('.e2 .app') : null;
  useEffect(() => { if (open) bar.current?.focus(); }, [open, id]);
  const panel = useRef<HTMLElement>(null);
  // Escape closes the panel first (not all of Flaunt), whenever it is on screen: the open sheet, or the
  // column beside the phone. It listens before the game's own Escape (capture) and stops it.
  useEffect(() => {
    if (hidden) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !panel.current?.getClientRects().length) return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [hidden, onClose]);
  const c = findCreator(id);
  if (!c || !host) return null;
  const r = relationshipOf(state, id);
  const hasThread = (state.social.inbox ?? []).some((m) => m.from === id);
  // M11 S4: romance rows appear only once there is something between you (a spark or being together).
  const rom = romanceOf(state);
  const official = officialOdds(state, id);
  const romanceRows = rom.partner === id ? (
    <>
      <li><div className="act" aria-disabled="true"><span aria-hidden="true">💞</span><span className="act__main"><b>Together</b><span className="odds odds--yes">Since Day {rom.since}{rom.public ? ' · public' : ' · private'}</span></span></div></li>
      {!rom.public && (
        <li><button type="button" className="act" onClick={() => askConfirm({ title: 'Go public?', body: 'A couple post. Shippers bring fans and Obsession Heat; some people bring haters.', confirm: 'Post it', keep: 'Not yet', onConfirm: goPublic })}>
          <Icon name="heart" size={16} /><span className="act__main"><b>Go public</b><span className="act__go">A couple post</span></span>
        </button></li>
      )}
      <li><button type="button" className="act" onClick={() => askConfirm({ title: 'End it?', body: 'Your bond drops and they write to you.', confirm: 'End it', keep: 'Stay together', onConfirm: breakUp })}>
        <Icon name="close" size={16} /><span className="act__main"><b>End it</b></span>
      </button></li>
    </>
  ) : rom.sparks[id] !== undefined ? (
    <li>
      <button type="button" className={`act ${official.allowed && oddsKind(official.decline) === 'yes' ? 'act--primary' : ''}`} aria-disabled={!official.allowed} onClick={() => official.allowed && askOfficial(id)}>
        <Icon name={official.allowed ? 'heart' : 'lock'} size={16} />
        <span className="act__main"><b>Ask to be official</b>{official.allowed && <span className={`odds odds--${oddsKind(official.decline)}`}>{ODDS_WORDS[oddsKind(official.decline)]}</span>}</span>
        {!official.allowed && <span className="chip chip--req">{official.why}</span>}
      </button>
    </li>
  ) : null;
  const tone = bondTone(r.score);

  return createPortal(
    <div className={`sx rel-host ${open ? 'is-open' : ''} ${hidden ? 'is-hidden' : ''} ${closing ? 'is-closing' : ''}`}>
      <div className={`stage__scrim ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className="rel" ref={panel} aria-label={`Relationship with ${c.handle}`}>
        <div className="rel__grip" />
        <header className="rel__bar" ref={bar} tabIndex={-1}>
          <Icon name="bond" size={16} /><span>Relationship</span>
          <button type="button" className="fx__close" aria-label="Close" onClick={onClose}><Icon name="close" size={16} /></button>
        </header>
        <div className="rel__body">
          <section className="rel__sec">
            <div className="rel__who">
              <PersonPic id={id} />
              <div>
                <b className="handle">{c.handle}</b>
                <div className="profile__line"><TierChip followers={creatorFollowers(state, id)} /><span>{r.role === 'rival' ? state.player.niche : c.niche}</span></div>
              </div>
              {personBody(id) && <Gender body={personBody(id)!} />}
              {r.role === 'rival' && <span className="chip chip--role">Rival</span>}
              {r.role === 'bestFriend' && <span className="chip chip--role">Best friend</span>}
            </div>
          </section>

          <section className="rel__sec">
            <h3>Bond</h3>
            <div className="rel__level"><span className={`bond-level bond--${tone}`}>{r.level}</span><span className="num">{r.score > 0 ? '+' : ''}{r.score} of 100</span></div>
            <BondBar score={r.score} />
            <p className="rel__next">{r.next}</p>
          </section>

          <section className="rel__sec">
            <h3>Stance</h3>
            {r.stance ? (
              <div className="rel__stance"><span className={`chip bond--${r.stance === 'feud' || r.stance === 'nemesis' ? 'neg' : 'pos'}`}>{r.stance[0].toUpperCase() + r.stance.slice(1)}</span><span>{r.stanceLine}</span></div>
            ) : (
              <p className="rel__stance">No stance yet. {r.role === 'rival' ? 'The feud starts when they decide you copied them.' : 'Stances come from what happens between you.'}</p>
            )}
          </section>

          <section className="rel__sec">
            <h3>Things to do</h3>
            <ul className="acts">
              {r.readyToCollab ? (
                <li><div className="act" aria-disabled="true"><Icon name="star" size={16} /><span className="act__main"><b>Collab agreed</b><span className="odds odds--yes">Make it in the Action tab by Day {state.flaunt.collab!.untilDay}</span></span></div></li>
              ) : r.collab && (
                <li>
                  <button
                    type="button"
                    className={`act ${r.collab.kind === 'yes' ? 'act--primary' : ''}`}
                    aria-disabled={r.collab.kind === 'locked'}
                    onClick={() => r.collab!.kind !== 'locked' && requestCollab(id)}
                  >
                    <Icon name={r.collab.kind === 'locked' ? 'lock' : 'star'} size={16} />
                    <span className="act__main">
                      <b>Ask for a collab</b>
                      {r.collab.kind !== 'locked' && <span className={`odds odds--${r.collab.kind}`}>{r.collab.words}{r.collab.reason ? `: ${r.collab.reason}` : ''}</span>}
                    </span>
                    {r.collab.kind === 'locked' && <span className="chip chip--req">{r.collab.words}</span>}
                  </button>
                </li>
              )}
              {/* M11 S4: hang out (opens Action → Hangouts with them). */}
              <li>
                <button type="button" className="act" onClick={() => onHangout(id)}>
                  <Icon name="bond" size={16} />
                  <span className="act__main"><b>Hang out</b><span className={`odds odds--${oddsKind(hangoutDecline(state, id))}`}>{ODDS_WORDS[oddsKind(hangoutDecline(state, id))]}</span></span>
                </button>
              </li>
              {romanceRows}
              <li>
                {hasThread ? (
                  <button type="button" className="act" onClick={() => onOpenThread(id)}>
                    <Icon name="message" size={16} />
                    <span className="act__main"><b>Reply</b><span className="act__go">Opens Inbox</span></span>
                  </button>
                ) : (
                  <div className="act" aria-disabled="true">
                    <Icon name="message" size={16} />
                    <span className="act__main"><b>Reply</b></span>
                    <span className="chip chip--req">No messages yet</span>
                  </div>
                )}
              </li>
            </ul>
          </section>

          <section className="rel__sec">
            <h3>Right now</h3>
            <p className="rel__thinks"><PersonPic id={id} /><q>{r.rightNow}</q></p>
          </section>

          <section className="rel__sec">
            <h3>Shared history</h3>
            {r.history.length ? (
              <ul className="history">
                {r.history.map((h, i) => (
                  <li key={i}><time>Day {h.day}</time><span>{h.text}</span><span className={`delta delta--${h.delta >= 0 ? 'pos' : 'neg'}`}>{h.delta >= 0 ? '+' : '−'}{Math.abs(h.delta)}</span></li>
                ))}
              </ul>
            ) : <p className="rel__last">Nothing yet. Likes count; collabs, requests and events count more.</p>}
            {r.lastContact !== undefined && <p className="rel__last">Last contact: Day {r.lastContact}</p>}
          </section>
        </div>
      </aside>
    </div>,
    host,
  );
}

function oddsKind(decline: number): 'yes' | 'maybe' | 'no' {
  return decline <= ODDS_LINES.yes ? 'yes' : decline >= ODDS_LINES.no ? 'no' : 'maybe';
}

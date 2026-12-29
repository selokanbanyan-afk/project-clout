// ─────────────────────────────────────────────────────────────
// TEAM (SD chapter 5; Milestone 5, decided Dec 14).
//
// Main screen: three sections, always in this order:
//   Managers → Editors → Moderators
// Each shows who is hired (one per role), their staff tier, skill
// and weekly wage, and an open-position card that opens recruiting
// for that role. Candidates change every week; better staff tiers
// open with the creator's tier; hiring costs a fee.
// ─────────────────────────────────────────────────────────────

import { useHelpTopic } from '../../components/partTopic';
import { useEffect, useState, type ReactNode } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, Portrait, Stat } from '../../components/Bits';
import { Icon, type IconName } from '../../components/Icon';
import { PersonFigure, PersonPic } from '../../character/PersonPic';
import { Button } from '../../components/Button';
import { Facts } from '../../components/ItemCard';
import { useFirstTime } from '../../components/FirstTime';
import { Modal } from '../../components/Modal';
import { ROLE_MIN_STAFF_TIER, STAFF_TIER_OPENS } from '../../config/economyConfig';
import { ROLES, type StaffMember, type TeamRole } from '../../data/team';
import { hiringFee, managerKnows, staffEffectText, staffEffectValue, staffWage } from '../../game/staff';
import { candidatesFor, hire, letGo, openStaffTier } from '../../game/team';
import { askConfirm } from '../../components/ConfirmDialog';
import { formatMoney } from '../../utils/format';
import { BackButton, useBackKey } from '../../components/BackButton';
import './TeamPanel.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

type Person = StaffMember;

/** The fixed section order. */
/** The icon of what each role improves: post quality, pay, Heat. */
const EFFECT_ICON: Record<TeamRole, IconName> = { Editor: 'star', Manager: 'money', Moderator: 'heat' };

/** Hire button text: the one-time fee and the weekly wage, both from the data. */
/**
 * v0.8: a person's face. Roster people are drawn by the rig (their look gets busier with the
 * tier); moderation bots show the bot icon; older hires with no roster person, the plain portrait.
 * Every face sits in the same 80 px frame, so cards keep one size.
 */
function Face({ person }: { person: Person }) {
  const bot = person.role === 'Moderator' && person.tier === 2 && !person.personId;
  return (
    <span className={`team-face team-face--t${person.tier}`} aria-hidden="true">
      {person.personId ? <PersonPic id={person.personId} large /> : bot ? <Icon name="bot" size={40} /> : <Portrait size={56} />}
    </span>
  );
}

const hireText = (p: Person) => `${tx('Hire', 'Rekrut')} · ${formatMoney(hiringFee(p))} + ${formatMoney(staffWage(p))}${tx('/wk', '/mgg')}`;

const SECTIONS: { role: TeamRole; title: string }[] = [
  { role: 'Manager', title: tx('Managers', 'Manajer') },
  { role: 'Editor', title: tx('Editors', 'Editor') },
  { role: 'Moderator', title: tx('Moderators', 'Moderator') },
];

export function TeamPanel({ request }: PanelProps) {
  const state = useGameState();
  useFirstTime('team');
  useHelpTopic('team');
  /** null = the team; a role or 'all' = recruiting. */
  const [recruiting, setRecruiting] = useState<TeamRole | 'all' | null>(null);
  // v0.9: Escape goes back to the team, like "‹ Team"; tapping Team on the dock again does too.
  useBackKey(recruiting !== null, () => setRecruiting(null));
  useEffect(() => { if (request.reset) setRecruiting(null); }, [request.reset]);
  const [detail, setDetail] = useState<Person | null>(null);
  const team = state.owned.team;
  const wages = team.reduce((sum, c) => sum + staffWage(c), 0);

  return (
    <div className="team">
      <div className="team__top">
        {recruiting ? (
          <BackButton to="Team" onBack={() => setRecruiting(null)} />
        ) : (
          <strong>{tx('Your team', 'Timmu')}</strong>
        )}
        <span className="row" style={{ gap: 'var(--space-2)' }}>
          <Stat icon="money" value={`${formatMoney(wages)}${tx('/wk', '/mgg')}`} label={tx('Weekly wages', 'Gaji per minggu')} />
          <Chip tone="plain">{tx(tx('Staff tier', 'Tier staf'), 'Tier staf')} {openStaffTier(state.player)}/4</Chip>
        </span>
      </div>

      {recruiting === null ? (
        SECTIONS.map(({ role, title }) => {
          const hired = team.filter((c) => c.role === role);
          return (
            <section key={role} className="team-section" data-tut={`team.${role}`} aria-label={title}>
              <header className="team-section__head">
                <h3 className="section-title">{title}</h3>
                <span className="small muted">{hired.length}</span>
              </header>
              <div className="team-section__people">
                {hired.map((c) => (
                  <PersonCard key={c.id} person={c} onOpen={() => setDetail(c)} />
                ))}
                {hired.length === 0 && (
                  <button type="button" className="recruit-slot" onClick={() => setRecruiting(role)} aria-label={tx(`Recruit a ${role.toLowerCase()}`, `Rekrut ${term(role).toLowerCase()}`)}>
                    <span className="team-face"><Portrait size={56} label={tx('Open position', 'Posisi kosong')} /></span>
                    <span className="small"><strong>{tx('+ Recruit', '+ Rekrut')}</strong></span>
                  </button>
                )}
              </div>
            </section>
          );
        })
      ) : (
        <Recruitment filter={recruiting} onFilter={setRecruiting} onOpen={setDetail} />
      )}

      <p className="small muted">{tx(
        `New people every week. Better staff open up as you grow: ${Object.entries(STAFF_TIER_OPENS).map(([t, tier]) => `${tier} (tier ${t})`).join(', ')}. Skill grows every payday, and so do wages.`,
        `Orang baru tiap minggu. Staf yang lebih bagus terbuka seiring kamu naik: ${Object.entries(STAFF_TIER_OPENS).map(([t, tier]) => `${term(tier)} (tier ${t})`).join(', ')}. Keahlian naik tiap gajian, gajinya juga.`)}</p>

      {detail && <PersonDetail person={detail} hired={state.owned.team.some((m) => m.id === detail.id)} onClose={() => setDetail(null)} />}
    </div>
  );
}

function Recruitment({ filter, onFilter, onOpen }: { filter: TeamRole | 'all'; onFilter: (f: TeamRole | 'all') => void; onOpen: (p: Person) => void }) {
  const state = useGameState();
  const roles = filter === 'all' ? SECTIONS.map((x) => x.role) : [filter];
  const candidates = roles.flatMap((r) => candidatesFor(state, r));
  const filled = (r: TeamRole) => state.owned.team.some((m) => m.role === r);

  return (
    <>
      <div className="pills" role="tablist" aria-label={tx('Role', 'Peran')}>
        {(['all', ...SECTIONS.map((s) => s.role)] as (TeamRole | 'all')[]).map((r) => (
          <button key={r} type="button" role="tab" aria-selected={filter === r} className={`pill ${filter === r ? 'is-on' : ''}`} onClick={() => onFilter(r)}>
            {r === 'all' ? tx('All', 'Semua') : SECTIONS.find((s) => s.role === r)?.title}
          </button>
        ))}
      </div>
      <div className="team__cards">
        {candidates.map((c) => (
          <PersonCard key={c.id} person={c} showRole onOpen={() => onOpen(c)} action={<Button variant="secondary" disabled={filled(c.role) || state.player.money < hiringFee(c)} onClick={() => confirmHire(c)} title={filled(c.role) ? tx(`Let your current ${c.role.toLowerCase()} go first`, `Berhentikan ${term(c.role).toLowerCase()}-mu yang sekarang dulu`) : undefined}>{hireText(c)}</Button>} />
        ))}
      </div>
      {candidates.length === 0 && !roles.some((r) => ROLE_MIN_STAFF_TIER[r] > openStaffTier(state.player)) && <p className="small muted">{openStaffTier(state.player) === 0 ? tx(`You can hire once you're ${STAFF_TIER_OPENS[1]}.`, `Kamu bisa merekrut setelah jadi ${term(STAFF_TIER_OPENS[1])}.`) : tx('Nobody is looking for work this week.', 'Minggu ini belum ada yang mencari kerja.')}</p>}
      {roles.filter((r) => ROLE_MIN_STAFF_TIER[r] > openStaffTier(state.player)).map((r) => (
        <p key={r} className="small muted">{tx(`${r}s are available once you're ${STAFF_TIER_OPENS[ROLE_MIN_STAFF_TIER[r]]}.`, `${term(r)} tersedia setelah kamu jadi ${term(STAFF_TIER_OPENS[ROLE_MIN_STAFF_TIER[r]])}.`)}</p>
      ))}
    </>
  );
}

/** V3 (M9): hiring is confirmed, naming the person and the fee. */
function confirmHire(person: Person): void {
  askConfirm({
    title: tx(`Hire ${person.name}?`, `Rekrut ${person.name}?`),
    body: <>{tx('You pay', 'Kamu bayar')} <strong>{formatMoney(hiringFee(person))}</strong> {tx('now, then', 'sekarang, lalu')} <strong>{formatMoney(staffWage(person))}</strong> {tx('a week.', 'per minggu.')}</>,
    confirm: `${tx('Hire', 'Rekrut')} ${person.name} · ${formatMoney(hiringFee(person))}`,
    keep: tx('Not now', 'Nanti dulu'),
    onConfirm: () => hire(person),
  });
}

function PersonCard({ person, onOpen, action, showRole = false }: { person: Person; onOpen: () => void; action?: ReactNode; showRole?: boolean }) {
  return (
    <article className="team-card">
      <button type="button" className="team-card__open" onClick={onOpen}>
        <Face person={person} />
        <strong className="small">{person.name}</strong>
        <span className="small muted">{showRole ? `${term(person.role)} · ` : ''}Tier {person.tier} · {tx('skill', 'keahlian')} {person.skill}/{person.potential}</span>
        <span className="team-card__effect">
          <Stat icon={EFFECT_ICON[person.role]} value={staffEffectValue(person)} label={staffEffectText(person)} tone="good" />
          {!action && <Stat icon="money" value={`${formatMoney(staffWage(person))}${tx('/wk', '/mgg')}`} label={tx('Weekly wage', 'Gaji per minggu')} />}
        </span>
        {/* ADR-105: what a Manager shows you in the post settings. */}
        {person.role === 'Manager' && <span className="team-card__knows">{managerKnows(person)}</span>}
      </button>
      {action}
    </article>
  );
}

function PersonDetail({ person, hired, onClose }: { person: Person; hired: boolean; onClose: () => void }) {
  const role = ROLES.find((r) => r.role === person.role);
  return (
    <Modal title={person.name} onClose={onClose}>
      <div className="row" style={{ gap: 'var(--space-3)', alignItems: 'center' }}>
        {person.personId ? <span className="team-figure"><PersonFigure id={person.personId} /></span> : <Face person={person} />}
        <div className="stack" style={{ gap: 2 }}>
          <strong>{term(person.role)}</strong>
          <span className="small muted">“{person.note}”</span>
        </div>
      </div>
      <Facts
        rows={[
          [tx('What they do', 'Tugasnya'), role?.benefit ?? '—'],
          [tx('Right now', 'Saat ini'), staffEffectText(person)],
          [tx('Staff tier', 'Tier staf'), `${person.tier} / 4`],
          [tx('Skill', 'Keahlian'), tx(`${person.skill} now, can reach ${person.potential}`, `Sekarang ${person.skill}, bisa sampai ${person.potential}`)],
          [tx('Weekly wage', 'Gaji per minggu'), `${formatMoney(staffWage(person))} ${tx('(rises with skill)', '(naik bersama keahlian)')}`],
          ...(hired ? [] : ([[tx('Hiring fee', 'Biaya rekrut'), formatMoney(hiringFee(person))]] as [string, string][])),
        ]}
      />
      <div className="sheet-actions">
        {hired ? (
          <Button variant="secondary" onClick={() => { letGo(person.id); onClose(); }}>{tx('Let go', 'Berhentikan')}</Button>
        ) : (
          <Button variant="primary" onClick={() => { onClose(); confirmHire(person); }}>{hireText(person)}</Button>
        )}
      </div>
    </Modal>
  );
}

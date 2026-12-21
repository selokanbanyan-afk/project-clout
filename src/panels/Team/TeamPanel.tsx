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

import { useEffect, useState, type ReactNode } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, Portrait, Stat } from '../../components/Bits';
import { Icon, type IconName } from '../../components/Icon';
import { PersonFigure, PersonPic } from '../../character/PersonPic';
import { Button } from '../../components/Button';
import { Facts } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { ROLE_MIN_STAFF_TIER, STAFF_TIER_OPENS } from '../../config/economyConfig';
import { ROLES, type StaffMember, type TeamRole } from '../../data/team';
import { hiringFee, staffEffectText, staffEffectValue, staffWage } from '../../game/staff';
import { candidatesFor, hire, letGo, openStaffTier } from '../../game/team';
import { askConfirm } from '../../components/ConfirmDialog';
import { formatMoney } from '../../utils/format';
import { BackButton, useBackKey } from '../../components/BackButton';
import './TeamPanel.css';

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

const hireText = (p: Person) => `Hire · ${formatMoney(hiringFee(p))} + ${formatMoney(staffWage(p))}/wk`;

const SECTIONS: { role: TeamRole; title: string }[] = [
  { role: 'Manager', title: 'Managers' },
  { role: 'Editor', title: 'Editors' },
  { role: 'Moderator', title: 'Moderators' },
];

export function TeamPanel({ request }: PanelProps) {
  const state = useGameState();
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
          <strong>Your team</strong>
        )}
        <span className="row" style={{ gap: 'var(--space-2)' }}>
          <Stat icon="money" value={`${formatMoney(wages)}/wk`} label="Weekly wages" />
          <Chip tone="plain">Staff tier {openStaffTier(state.player) || '—'}/4 open</Chip>
        </span>
      </div>

      {recruiting === null ? (
        SECTIONS.map(({ role, title }) => {
          const hired = team.filter((c) => c.role === role);
          return (
            <section key={role} className="team-section" aria-label={title}>
              <header className="team-section__head">
                <h3 className="section-title">{title}</h3>
                <span className="small muted">{hired.length}</span>
              </header>
              <div className="team-section__people">
                {hired.map((c) => (
                  <PersonCard key={c.id} person={c} onOpen={() => setDetail(c)} />
                ))}
                {hired.length === 0 && (
                  <button type="button" className="recruit-slot" onClick={() => setRecruiting(role)} aria-label={`Recruit a ${role.toLowerCase()}`}>
                    <span className="team-face"><Portrait size={56} label="Open position" /></span>
                    <span className="small"><strong>+ Recruit</strong></span>
                  </button>
                )}
              </div>
            </section>
          );
        })
      ) : (
        <Recruitment filter={recruiting} onFilter={setRecruiting} onOpen={setDetail} />
      )}

      <p className="small muted">Candidates change every week. Moderators start at {STAFF_TIER_OPENS[ROLE_MIN_STAFF_TIER.Moderator]}, and the first ones are bots. Better staff tiers open at {Object.entries(STAFF_TIER_OPENS).map(([t, tier]) => `${tier} (tier ${t})`).join(', ')}. Skill grows every payday up to each person's potential; wages grow with it.</p>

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
      <div className="pills" role="tablist" aria-label="Role">
        {(['all', ...SECTIONS.map((s) => s.role)] as (TeamRole | 'all')[]).map((r) => (
          <button key={r} type="button" role="tab" aria-selected={filter === r} className={`pill ${filter === r ? 'is-on' : ''}`} onClick={() => onFilter(r)}>
            {r === 'all' ? 'All' : SECTIONS.find((s) => s.role === r)?.title}
          </button>
        ))}
      </div>
      <div className="team__cards">
        {candidates.map((c) => (
          <PersonCard key={c.id} person={c} showRole onOpen={() => onOpen(c)} action={<Button variant="secondary" disabled={filled(c.role) || state.player.money < hiringFee(c)} onClick={() => confirmHire(c)} title={filled(c.role) ? `Let your current ${c.role.toLowerCase()} go first` : undefined}>{hireText(c)}</Button>} />
        ))}
      </div>
      {candidates.length === 0 && !roles.some((r) => ROLE_MIN_STAFF_TIER[r] > openStaffTier(state.player)) && <p className="small muted">{openStaffTier(state.player) === 0 ? `Hiring opens at ${STAFF_TIER_OPENS[1]}.` : 'No one is looking right now.'}</p>}
      {roles.filter((r) => ROLE_MIN_STAFF_TIER[r] > openStaffTier(state.player)).map((r) => (
        <p key={r} className="small muted">{r}s are hired from {STAFF_TIER_OPENS[ROLE_MIN_STAFF_TIER[r]]} (staff tier {ROLE_MIN_STAFF_TIER[r]}).</p>
      ))}
    </>
  );
}

/** V3 (M9): hiring is confirmed, naming the person and the fee. */
function confirmHire(person: Person): void {
  askConfirm({
    title: `Hire ${person.name}?`,
    body: <>The hiring fee is <strong>{formatMoney(hiringFee(person))}</strong> now, then <strong>{formatMoney(staffWage(person))}</strong> a week in wages.</>,
    confirm: `Hire ${person.name} · ${formatMoney(hiringFee(person))}`,
    keep: 'Not now',
    onConfirm: () => hire(person),
  });
}

function PersonCard({ person, onOpen, action, showRole = false }: { person: Person; onOpen: () => void; action?: ReactNode; showRole?: boolean }) {
  return (
    <article className="team-card">
      <button type="button" className="team-card__open" onClick={onOpen}>
        <Face person={person} />
        <strong className="small">{person.name}</strong>
        <span className="small muted">{showRole ? `${person.role} · ` : ''}Tier {person.tier} · skill {person.skill}/{person.potential}</span>
        <span className="team-card__effect">
          <Stat icon={EFFECT_ICON[person.role]} value={staffEffectValue(person)} label={staffEffectText(person)} tone="good" />
          {!action && <Stat icon="money" value={`${formatMoney(staffWage(person))}/wk`} label="Weekly wage" />}
        </span>
      </button>
      {action}
    </article>
  );
}

function PersonDetail({ person, hired, onClose }: { person: Person; hired: boolean; onClose: () => void }) {
  const state = useGameState();
  const role = ROLES.find((r) => r.role === person.role);
  // A Moderator hired today starts tomorrow night (M5); Editors and Managers help at once.
  const startsTomorrow = hired && person.role === 'Moderator' && person.hiredDay === state.player.day && state.day.moderation !== 'staff';
  return (
    <Modal title={person.name} onClose={onClose}>
      <div className="row" style={{ gap: 'var(--space-3)', alignItems: 'center' }}>
        {person.personId ? <span className="team-figure"><PersonFigure id={person.personId} /></span> : <Face person={person} />}
        <div className="stack" style={{ gap: 2 }}>
          <strong>{person.role}</strong>
          <span className="small muted">“{person.note}”</span>
        </div>
      </div>
      <Facts
        rows={[
          ['Does', role?.benefit ?? '—'],
          ['At this skill', staffEffectText(person)],
          ...(startsTomorrow ? ([['Starts', 'Tomorrow (tonight you still moderate)']] as [string, string][]) : []),
          ['Staff tier', `${person.tier} of 4`],
          ['Skill', `${person.skill} now, can grow to ${person.potential}`],
          ['Weekly wage', `${formatMoney(staffWage(person))} (rises with skill)`],
          ...(hired ? [] : ([['Hiring fee', formatMoney(hiringFee(person))]] as [string, string][])),
        ]}
      />
      {hired ? (
        <Button variant="secondary" onClick={() => { letGo(person.id); onClose(); }}>Let go</Button>
      ) : (
        <Button variant="primary" onClick={() => { onClose(); confirmHire(person); }}>{hireText(person)}</Button>
      )}
    </Modal>
  );
}

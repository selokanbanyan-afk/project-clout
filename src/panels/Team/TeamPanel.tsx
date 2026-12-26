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

import { useState, type ReactNode } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip, Portrait, Stat } from '../../components/Bits';
import { Button } from '../../components/Button';
import { Facts } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { ROLE_MIN_STAFF_TIER, STAFF_TIER_OPENS } from '../../config/economyConfig';
import { ROLES, type StaffMember, type TeamRole } from '../../data/team';
import { hiringFee, staffEffectText, staffWage } from '../../game/staff';
import { candidatesFor, hire, letGo, openStaffTier } from '../../game/team';
import { askConfirm } from '../../components/ConfirmDialog';
import { formatMoney } from '../../utils/format';
import './TeamPanel.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

type Person = StaffMember;

/** The fixed section order. */
const SECTIONS: { role: TeamRole; title: string }[] = [
  { role: 'Manager', title: tx('Managers', 'Manajer') },
  { role: 'Editor', title: tx('Editors', 'Editor') },
  { role: 'Moderator', title: tx('Moderators', 'Moderator') },
];

export function TeamPanel(_props: PanelProps) {
  const state = useGameState();
  /** null = the team; a role or 'all' = recruiting. */
  const [recruiting, setRecruiting] = useState<TeamRole | 'all' | null>(null);
  const [detail, setDetail] = useState<Person | null>(null);
  const team = state.owned.team;
  const wages = team.reduce((sum, c) => sum + staffWage(c), 0);

  return (
    <div className="team">
      <div className="team__top">
        {recruiting ? (
          <button type="button" className="text-button" onClick={() => setRecruiting(null)}>{tx('← Team', '← Team')}</button>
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
                  <button type="button" className="recruit-slot" onClick={() => setRecruiting(role)} aria-label={tx(`Recruit a ${role.toLowerCase()}`, `Rekrut ${term(role).toLowerCase()}`)}>
                    <Portrait size={56} label={tx('Open position', 'Posisi kosong')} />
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
          <PersonCard key={c.id} person={c} showRole onOpen={() => onOpen(c)} action={<Button variant="secondary" disabled={filled(c.role) || state.player.money < hiringFee(c)} onClick={() => confirmHire(c)} title={filled(c.role) ? tx(`Let your current ${c.role.toLowerCase()} go first`, `Berhentikan ${term(c.role).toLowerCase()}-mu yang sekarang dulu`) : undefined}>{tx('Hire', 'Rekrut')} · {formatMoney(hiringFee(c))}</Button>} />
        ))}
      </div>
      {candidates.length === 0 && !roles.some((r) => ROLE_MIN_STAFF_TIER[r] > openStaffTier(state.player)) && <p className="small muted">{openStaffTier(state.player) === 0 ? tx(`You can hire once you're ${STAFF_TIER_OPENS[1]}.`, `Kamu bisa merekrut setelah jadi ${term(STAFF_TIER_OPENS[1])}.`) : tx('Nobody is looking for work this week.', 'Minggu ini belum ada yang cari kerja.')}</p>}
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
        <Portrait size={64} label={person.name} />
        <strong className="small">{person.name}</strong>
        <span className="small muted">{showRole ? `${term(person.role)} · ` : ''}Tier {person.tier} · {tx('skill', 'keahlian')} {person.skill}/{person.potential}</span>
        <span className="small">{formatMoney(staffWage(person))}{tx('/wk', '/mgg')}</span>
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
        <Portrait size={72} />
        <div className="stack" style={{ gap: 2 }}>
          <strong>{term(person.role)}</strong>
          <span className="small muted">“{person.note}”</span>
        </div>
      </div>
      <Facts
        rows={[
          [tx('What they do', 'Tugasnya'), role?.benefit ?? '—'],
          [tx('Right now', 'Saat ini'), staffEffectText(person)],
          ...(startsTomorrow ? ([[tx('Starts', 'Mulai'), tx('Tomorrow. Tonight you still moderate', 'Besok. Malam ini masih kamu yang moderasi')]] as [string, string][]) : []),
          [tx('Staff tier', 'Tier staf'), `${person.tier} / 4`],
          [tx('Skill', 'Keahlian'), tx(`${person.skill} now, can reach ${person.potential}`, `Sekarang ${person.skill}, bisa sampai ${person.potential}`)],
          [tx('Weekly wage', 'Gaji per minggu'), `${formatMoney(staffWage(person))} ${tx('(rises with skill)', '(naik bersama keahlian)')}`],
          ...(hired ? [] : ([[tx('Hiring fee', 'Biaya rekrut'), formatMoney(hiringFee(person))]] as [string, string][])),
        ]}
      />
      {hired ? (
        <Button variant="secondary" onClick={() => { letGo(person.id); onClose(); }}>{tx('Let go', 'Berhentikan')}</Button>
      ) : (
        <Button variant="primary" onClick={() => { onClose(); confirmHire(person); }}>{tx('Hire', 'Rekrut')} · {formatMoney(hiringFee(person))}</Button>
      )}
    </Modal>
  );
}

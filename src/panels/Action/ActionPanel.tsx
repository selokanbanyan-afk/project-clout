// ─────────────────────────────────────────────────────────────
// ACTION: where the day's slots are spent (SD chapter 1).
// Six groups: Content (the post composer), Jobs, Moderation,
// Special, Hangouts (M11 S4), Go out (ADR-089). Committing an action closes the panel and the day
// flow takes over (mini-game → result → events).
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { tutorialSignal } from '../../game/commands';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { TabBody, Tabs } from '../../components/Tabs';
import { SlotStrip } from '../../components/SlotChips';
import { CARRIES, SLOT_MOODS, type SlotUse } from '../../data/slots';
import type { IconName } from '../../components/Icon';
import { showPart, useHelpTopic } from '../../components/partTopic';
import type { PartId, TopicId } from '../../data/features';
import { lockLine, opensStepwise, partLock, specialsKnown } from '../../game/features';
import { slotsLeft } from '../../game/selectors';
import { carryName, carryNow, moodNow } from '../../game/slots';
import { clearComposerDraft } from './composerDraft';
import { Composer } from './Composer';
import { GoOutTab } from './GoOutTab';
import { HangoutsTab } from './HangoutsTab';
import { JobsTab } from './JobsTab';
import { ModerationTab } from './ModerationTab';
import { SpecialTab } from './SpecialTab';
import './ActionPanel.css';
import { tx } from '../../text/language';

type Group = 'content' | 'jobs' | 'moderation' | 'special' | 'hangouts' | 'out';
/** ADR-106: the part of the game a tab belongs to, and what its "?" explains. */
const PART: Partial<Record<Group, PartId>> = { hangouts: 'hangouts', out: 'out' };
const HELP: Record<Group, TopicId> = { content: 'posts', jobs: 'jobs', moderation: 'comments', special: 'special', hangouts: 'hangouts', out: 'out' };
const ORDER: Group[] = ['content', 'jobs', 'moderation', 'special', 'hangouts', 'out'];

export function ActionPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  // ADR-106: the tabs that are open, and only the next one that isn't (dark, with what opens it).
  const shut = (g: Group) => (PART[g] ? partLock(state, PART[g]) : null);
  const nextShut = ORDER.find(shut);
  const shown = (g: Group) => (g === 'special' ? specialsKnown(state) : g === 'moderation' ? !opensStepwise(state) || state.player.day > 1 || request.tab === g : !shut(g) || g === nextShut);
  const [group, setGroup] = useState<Group>(request.tab && !shut(request.tab as Group) ? (request.tab as Group) : 'content');
  useHelpTopic(HELP[group]);
  useEffect(() => { if (group === 'hangouts') tutorialSignal('open:hangouts'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => onOpen(null);
  // ADR-087: a mark on the tabs this slot, or what the last action left, helps.
  const mood = moodNow(state), carry = carryNow(state);
  const mark = (use: SlotUse) => (slotsLeft(state) < 1 ? undefined
    : carry && CARRIES[carry.kind].helps.includes(use) ? carryName(carry)
    : mood && SLOT_MOODS[mood].helps === use ? SLOT_MOODS[mood].name : undefined);
  // v0.9: tapping Action on the dock again goes back to the tab's first screen (the composer's list, the jobs).
  const [reset, setReset] = useState(request.reset ?? 0);
  if ((request.reset ?? 0) !== reset) { clearComposerDraft(); setReset(request.reset ?? 0); }

  return (
    <>
      <Tabs
        tabs={([
          { key: 'content', label: tx('Content', 'Konten'), icon: 'camera', mark: mark('content') },
          { key: 'jobs', label: tx('Jobs', 'Kerja'), icon: 'job', mark: mark('jobs') },
          { key: 'moderation', label: tx('Moderate', 'Moderasi'), icon: 'comment' },
          { key: 'special', label: tx('Special', 'Spesial'), icon: 'star', count: state.specials.length },
          { key: 'hangouts', label: tx('Hangouts', 'Nongkrong'), icon: 'duo', mark: mark('hangouts') },
          { key: 'out', label: tx('Go out', 'Jalan'), icon: 'town', mark: mark('hangouts') },
        ] as { key: Group; label: string; icon: IconName; count?: number; mark?: string }[]).filter((t) => shown(t.key)).map((t) => { const lock = shut(t.key); return lock ? { ...t, mark: undefined, lock: lockLine(lock) } : t; })}
        onLocked={(g) => showPart(PART[g]!)}
        active={group}
        onChange={(g) => { setGroup(g); if (g === 'hangouts') tutorialSignal('open:hangouts'); }}
        tutPrefix="action.tab"
      />
      <SlotStrip state={state} />
      <TabBody key={reset} tab={group} order={ORDER}>
        {group === 'content' && <Composer onCommitted={close} onOpen={onOpen} />}
        {group === 'jobs' && <JobsTab onCommitted={close} />}
        {group === 'moderation' && <ModerationTab onCommitted={close} />}
        {group === 'special' && <SpecialTab onCommitted={close} />}
        {group === 'hangouts' && <HangoutsTab onCommitted={close} onOpen={onOpen} initialPerson={request.person} />}
        {group === 'out' && <GoOutTab onCommitted={close} />}
      </TabBody>
    </>
  );
}

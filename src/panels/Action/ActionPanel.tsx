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
const ORDER: Group[] = ['content', 'jobs', 'moderation', 'special', 'hangouts', 'out'];

export function ActionPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [group, setGroup] = useState<Group>((request.tab as Group) ?? 'content');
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
        tabs={[
          { key: 'content', label: tx('Content', 'Konten'), icon: 'camera', mark: mark('content') },
          { key: 'jobs', label: tx('Jobs', 'Kerja'), icon: 'job', mark: mark('jobs') },
          { key: 'moderation', label: tx('Moderate', 'Moderasi'), icon: 'comment' },
          { key: 'special', label: tx('Special', 'Spesial'), icon: 'star', count: state.specials.length },
          { key: 'hangouts', label: tx('Hangouts', 'Nongkrong'), icon: 'duo', mark: mark('hangouts') },
          { key: 'out', label: tx('Go out', 'Jalan'), icon: 'town', mark: mark('hangouts') },
        ]}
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
        {group === 'hangouts' && <HangoutsTab onCommitted={close} initialPerson={request.person} />}
        {group === 'out' && <GoOutTab onCommitted={close} />}
      </TabBody>
    </>
  );
}

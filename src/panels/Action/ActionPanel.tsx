// ─────────────────────────────────────────────────────────────
// ACTION: where the day's slots are spent (SD chapter 1).
// Five groups: Content (the post composer), Jobs, Moderation,
// Special, Hangouts (M11 S4). Committing an action closes the panel and the day
// flow takes over (mini-game → result → events).
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { tutorialSignal } from '../../game/commands';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Tabs } from '../../components/Tabs';
import { Composer } from './Composer';
import { HangoutsTab } from './HangoutsTab';
import { JobsTab } from './JobsTab';
import { ModerationTab } from './ModerationTab';
import { SpecialTab } from './SpecialTab';
import './ActionPanel.css';
import { tx } from '../../text/language';

type Group = 'content' | 'jobs' | 'moderation' | 'special' | 'hangouts';

export function ActionPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [group, setGroup] = useState<Group>((request.tab as Group) ?? 'content');
  useEffect(() => { if (group === 'hangouts') tutorialSignal('open:hangouts'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => onOpen(null);

  return (
    <>
      <Tabs
        tabs={[
          { key: 'content', label: tx('Content', 'Konten') },
          { key: 'jobs', label: tx('Jobs', 'Kerja') },
          { key: 'moderation', label: tx('Moderation', 'Moderasi') },
          { key: 'special', label: `${tx('Special', 'Spesial')}${state.specials.length ? ` (${state.specials.length})` : ''}` },
          { key: 'hangouts', label: tx('Hangouts', 'Nongkrong') },
        ]}
        active={group}
        onChange={(g) => { setGroup(g); if (g === 'hangouts') tutorialSignal('open:hangouts'); }}
        tutPrefix="action.tab"
      />
      {group === 'content' && <Composer onCommitted={close} onOpen={onOpen} />}
      {group === 'jobs' && <JobsTab onCommitted={close} />}
      {group === 'moderation' && <ModerationTab onCommitted={close} />}
      {group === 'special' && <SpecialTab onCommitted={close} />}
      {group === 'hangouts' && <HangoutsTab onCommitted={close} initialPerson={request.person} />}
    </>
  );
}

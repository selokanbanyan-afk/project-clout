// ─────────────────────────────────────────────────────────────
// ACTION: where the day's slots are spent (SD chapter 1).
// Four groups: Content (the post composer), Jobs, Moderation,
// Special. Committing an action closes the panel and the day
// flow takes over (mini-game → result → events).
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Stat } from '../../components/Bits';
import { Tabs } from '../../components/Tabs';
import { slotsLeft } from '../../game/selectors';
import { Composer } from './Composer';
import { JobsTab } from './JobsTab';
import { ModerationTab } from './ModerationTab';
import { SpecialTab } from './SpecialTab';
import './ActionPanel.css';

type Group = 'content' | 'jobs' | 'moderation' | 'special';

export function ActionPanel({ request, onOpen }: PanelProps) {
  const state = useGameState();
  const [group, setGroup] = useState<Group>((request.tab as Group) ?? 'content');
  const left = slotsLeft(state);
  const close = () => onOpen(null);

  return (
    <>
      <Stat icon="slot" value={`${left} left today`} label="Slots left today" />
      <Tabs
        tabs={[
          { key: 'content', label: 'Content' },
          { key: 'jobs', label: 'Jobs' },
          { key: 'moderation', label: 'Moderation' },
          { key: 'special', label: `Special${state.specials.length ? ` (${state.specials.length})` : ''}` },
        ]}
        active={group}
        onChange={setGroup}
      />
      {group === 'content' && <Composer onCommitted={close} onOpen={onOpen} />}
      {group === 'jobs' && <JobsTab onCommitted={close} />}
      {group === 'moderation' && <ModerationTab onCommitted={close} />}
      {group === 'special' && <SpecialTab onCommitted={close} />}
    </>
  );
}

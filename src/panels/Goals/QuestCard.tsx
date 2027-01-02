// A QUEST OF THE STORY (ADR-121), in Goals: what to do and why, each task with how far it is, and the reward. A task opens its screen.
import type { PanelProps } from '../../app/panelTypes';
import { GoalBar } from '../../components/GoalBar';
import { Icon } from '../../components/Icon';
import { questPay, type QuestView } from '../../game/mainStory';
import { tx } from '../../text/language';
import { formatNumber } from '../../utils/format';

export function QuestCard({ quest, onOpen }: { quest: QuestView; onOpen: PanelProps['onOpen'] }) {
  return (
    <div className={`goal goal--quest ${quest.done ? 'is-ready' : ''}`}>
      <strong>{quest.title}</strong><b className="goal__pay">{questPay(quest.reward)}</b>
      <span className="goal__why">{quest.done ? tx('Done. You\'ll hear from them soon.', 'Selesai. Sebentar lagi ada kabar dari mereka.') : quest.why}</span>
      {!quest.done && quest.tasks.map((t) => {
        const done = t.value >= t.need, to = t.goesTo;
        const body = (
          <>
            <span className="quest-task__text">{done && <Icon name="check" size={16} />}{t.text}<b>{formatNumber(t.value)}/{formatNumber(t.need)}</b></span>
            {!done && t.need > 1 && <GoalBar value={t.value} target={t.need} />}
            {!done && <span className="goal__how"><Icon name={to ? 'pin' : 'info'} size={16} />{t.hint}{to && <i aria-hidden="true">›</i>}</span>}
          </>
        );
        return to && !done ? <button key={t.text} type="button" className="quest-task" onClick={() => onOpen(to)}>{body}</button> : <div key={t.text} className={`quest-task ${done ? 'is-done' : ''}`}>{body}</div>;
      })}
    </div>
  );
}

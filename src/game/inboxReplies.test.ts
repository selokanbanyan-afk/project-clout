import { describe, expect, it } from 'vitest';
import { BFF_CHECK_IN, BFF_STORY, REPLIES, TOPIC_REPLIES } from '../data/inboxLines';
import { createInitialState } from './store';
import { pickedReply, repliesFor, sendMessage } from './inbox';

const first = (kind: 'bffStory' | 'bffCheckIn', text: string, ref?: string) => {
  const s = sendMessage(createInitialState('demo'), 'brian', kind, [text], ref);
  return { s, m: s.social.inbox![0] };
};

describe('replies fit the message (ADR-112)', () => {
  it('each of the Best Friend\'s messages has its own replies', () => {
    for (const b of BFF_STORY) if ('topic' in b) expect(TOPIC_REPLIES[b.topic].length, b.topic).toBeGreaterThan(1);
    for (const k of Object.keys(BFF_CHECK_IN)) expect(TOPIC_REPLIES[k].length, k).toBeGreaterThan(1);
  });
  it('the cookie stall news is answered with congratulations, not "Of course!"', () => {
    const { s, m } = first('bffStory', BFF_STORY[0].text, 'stallNews');
    expect(repliesFor(s, m).map((r) => r.id)).toEqual(['newsCongrats', 'newsFree']);
  });
  it('a message from an older save is known by its words, and an old answer keeps its label', () => {
    const { s, m } = first('bffStory', BFF_STORY[0].text);
    expect(repliesFor(s, m)[0].id).toBe('newsCongrats');
    expect(pickedReply({ ...m, picked: 'yes' })?.label).toBe(REPLIES.bffStory[0].label);
  });
});

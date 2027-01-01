// M13: New Game, story start and Brian's tutorial.
import { describe, expect, it } from 'vitest';
import { resetGame } from './commands';
import { bestFriendPerson } from './social';
import { bffPostsOn } from './hangouts';
import { getState } from './store';

describe('M13 · Brian posts from day 1 (M13-D22)', () => {
  it('posts on 1, 4, 7, 10 and not on 3 or 6', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 10].filter(bffPostsOn)).toEqual([1, 4, 7, 10]);
  });
  it('a new game opens with his post in the feed', () => {
    resetGame('new');
    const s = getState();
    const bf = bestFriendPerson(s).id;
    expect(s.flaunt.feed.filter((p) => p.author === bf && p.day === 1)).toHaveLength(1);
  });
});

import { chooseEventOption, continueAfterCelebration, continueAfterEvent, continueAfterResult, goToSleep, moderateAutomatically, setTutorialTips, startAction, startNextDay, tutorialSignal } from './commands';
import { castText, ME, setFollow } from './social';
import { deserialize, serialize } from './save';
import { createInitialState, updateState } from './store';
import { currentStep } from './tutorial';
import { replyToMessage } from './inbox';
import { TUTORIAL_GIFT } from '../data/story/tutorial';
import { findClothing, fitsBody } from '../data/clothing';
import { vi } from 'vitest';

const TUTORIAL = { tutorial: { tips: true, coldOpen: 'seen' as const } };
const step = () => getState().tutorial.step;
/**
 * Finish whatever the day flow is showing (results, events, a level-up or a follower milestone) until the game
 * is idle or the tally. The milestone matters: a lucky first post can pass one, and before it was dismissed
 * here the test failed about 1 run in 7 (the next action couldn't start behind the milestone screen).
 */
function settle() {
  for (let i = 0; i < 10; i++) {
    const f = getState().flow;
    if (f.phase === 'result') continueAfterResult();
    else if (f.phase === 'event') { if (f.chosen === null) chooseEventOption(0); else continueAfterEvent(); }
    else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') continueAfterCelebration();
    else break;
  }
}
function endDay() {
  goToSleep(); settle();
  if (getState().flow.phase === 'moderation') { moderateAutomatically(); settle(); }
  expect(getState().flow.phase).toBe('tally');
  startNextDay();
}

describe('M13 · new games, save v15 and tokens', () => {
  it('a tutorial game starts at D1-1 with no Welcome event; tests and the demo never see the tutorial', () => {
    resetGame('new', TUTORIAL);
    const s = getState();
    expect(s.tutorial).toMatchObject({ step: 'd1.wake', tips: true, seen: ['d1.wake'] });
    expect(s.story.coldOpen).toBe('seen');
    expect(s.eventQueue.some((q) => q.id === 'welcome')).toBe(false);
    expect(s.flow.phase).toBe('idle');
    expect(createInitialState('new').tutorial.step).toBe('done');
    expect(createInitialState('demo').story.coldOpen).toBe('legacy');
  });
  it('saves from v14 migrate to v15 with the tutorial done', () => {
    const old = JSON.parse(serialize(createInitialState('demo')));
    delete old.state.tutorial; delete old.state.story; old.v = 14;
    const s = deserialize(JSON.stringify(old))!;
    expect(s.tutorial.step).toBe('done');
    expect(s.story).toEqual({ coldOpen: 'legacy', flags: [] });
  });
  it('fills {yacht} the same for everybody, beside the rival and pronoun tokens', () => {
    const s = createInitialState('new');
    const as = (body: 'feminine' | 'masculine' | 'neutral') => castText({ ...s, look: { ...s.look, body } }, 'is this {yacht}? ask {player.her}. {rival.handle}');
    expect(as('masculine')).toBe('is this Yacht Waiter? ask him. @sasha.slays');
    expect(as('feminine')).toBe('is this Yacht Waiter? ask her. @sasha.slays');
    expect(as('neutral')).toBe('is this Yacht Waiter? ask them. @sasha.slays');
  });
  it('the day-2 gift is a Basic piece that fits each body', () => {
    for (const [body, id] of Object.entries(TUTORIAL_GIFT)) {
      const item = findClothing(id)!;
      expect(item.grade, id).toBe('Basic');
      expect(fitsBody(item, body), id).toBe(true);
    }
  });
});

describe('M13 · Brian walks the player through days 1 to 5', () => {
  it('runs every step in order, plays the story card, the scripted comments, the gift and the invite', () => {
    resetGame('new', TUTORIAL);
    tutorialSignal('reply'); expect(step()).toBe('d1.bar');
    tutorialSignal('bar'); expect(step()).toBe('d1.action');
    tutorialSignal('open:action'); expect(step()).toBe('d1.firstPost');
    tutorialSignal('open:composer'); expect(step()).toBe('d1.composer');
    tutorialSignal('create'); expect(step()).toBe('d1.minigame');
    startAction('photo', 'auto');
    const s1 = getState();
    expect(s1.story.firstPost).toBeTruthy();
    const post = s1.flaunt.feed.find((p) => p.id === s1.story.firstPost)!;
    expect(post.comments[0].text).toMatch(/WAIT is this Yacht Waiter\?\?/);
    expect(s1.flow.phase === 'result' && s1.flow.result.post?.comments[1].text).toBe('10K followers, check bio');
    settle();
    expect(step()).toBe('d1.flaunt');
    expect(getState().tutorial.after).toBe('d1.minigame');
    tutorialSignal('run:d1.minigame:after'); expect(getState().tutorial.after).toBeUndefined();
    tutorialSignal('open:flaunt'); tutorialSignal('close:flaunt'); expect(step()).toBe('d1.job');
    startAction('convenience-store', 'auto');
    expect(step()).toBe('d1.card');
    continueAfterResult();
    expect(getState().flow).toMatchObject({ phase: 'event', eventId: 'yacht-receipt' });
    chooseEventOption(1);
    expect(getState().story.flags).toContain('ownedTheMeme');
    continueAfterEvent();
    expect(step()).toBe('d1.free');
    startAction('photo', 'auto'); settle();
    expect(step()).toBe('d1.night');
    goToSleep(); settle();
    moderateAutomatically(); settle();
    expect(getState().flow.phase).toBe('tally');
    expect(step()).toBe('d1.tally');
    startNextDay();
    expect(getState().player.day).toBe(2);
    expect(step()).toBe('d2.goals');
    expect(getState().tutorial.after).toBe('d1.tally');

    tutorialSignal('open:goals'); tutorialSignal('close:goals');
    expect(step()).toBe('d2.gift');
    const gift = TUTORIAL_GIFT[getState().look.body];
    expect(getState().wardrobe.owned).toContain(gift);
    updateState((s) => ({ ...s, wardrobe: { ...s.wardrobe, equipped: { ...s.wardrobe.equipped, Dresses: gift } } }));
    expect(step()).toBe('d2.free');
    endDay();
    expect(step()).toBe('d3.map');
    tutorialSignal('close:store:clothing'); expect(step()).toBe('d3.free');
    endDay();
    expect(step()).toBe('d4.follow');
    updateState((s) => setFollow(setFollow(s, ME, 'lena', true), ME, 'rio', true));
    expect(step()).toBe('d4.free');
    goToSleep(); settle();
    if (getState().flow.phase === 'moderation') { moderateAutomatically(); settle(); }
    expect(step()).toBe('d4.invite');
    const invite = getState().social.inbox!.find((m) => m.kind === 'tutorialInvite')!;
    expect(invite.ref).toBe('park@5');
    replyToMessage(invite.id, 'in');
    expect(step()).toBe('d5.hangout');
    expect(currentStep(getState())).toBeUndefined(); // waits for day 5
    startNextDay();
    expect(step()).toBe('d5.hangout');
    expect(currentStep(getState())?.id).toBe('d5.hangout');
  });

  it('the day-4 invite comes with the Evening, while there is still time to answer it (ADR-076)', () => {
    resetGame('new', TUTORIAL);
    updateState((s) => ({ ...s, eventQueue: [], player: { ...s.player, day: 4 }, day: { ...s.day, slotIndex: 1 }, tutorial: { ...s.tutorial, step: 'd4.free', seen: ['d4.free'] } }));
    startAction('convenience-store', 'auto'); settle();
    expect(getState().day.slotIndex).toBeGreaterThanOrEqual(2);
    expect(getState().social.inbox!.filter((m) => m.kind === 'tutorialInvite' && !m.read)).toHaveLength(1);
    expect(getState().tutorial.step).toBe('d4.invite');
  });

  it('wandering off: steps left on day 1 are dropped and day 2 starts at Goals; Chapter 1 waits for day 6', () => {
    resetGame('new', TUTORIAL);
    endDay();
    expect(step()).toBe('d2.goals');
    endDay();
    expect(step()).toBe('d3.map');
    endDay();
    expect(step()).toBe('d4.follow');
    endDay();
    expect(['d5.hangout', 'd5.notBooked']).toContain(step());
    startAction('convenience-store', 'auto'); settle();
    tutorialSignal('run:d5.letGo');
    expect(step()).toBe('d5.chapter');
    expect(currentStep(getState())).toBeUndefined();
    endDay();
    expect(currentStep(getState())?.id).toBe('d5.chapter');
    tutorialSignal('chapter');
    expect(step()).toBe('done');
  });

  it('tips off: Brian\'s first lines arrive as a message, and the story still plays', () => {
    resetGame('new', { tutorial: { tips: false, coldOpen: 'skipped' } });
    const s = getState();
    const msg = s.social.inbox!.find((m) => m.kind === 'tutorial' && m.ref === 'd1.wake')!;
    expect(msg.text.startsWith('Morning! Last night you ')).toBe(true);
    startAction('convenience-store', 'auto'); continueAfterResult();
    expect(getState().flow).toMatchObject({ phase: 'event', eventId: 'yacht-receipt' });
    setTutorialTips(true);
    expect(getState().tutorial.tips).toBe(true);
  });

  it('draws nothing from the random stream: days 1 to 5 end in the same place with tips on and off', () => {
    // The game's random numbers come from Math.random: count the draws over the same five days.
    const run = (tutorial?: { tips: boolean; coldOpen: 'seen' }) => {
      let n = 0;
      const spy = vi.spyOn(Math, 'random').mockImplementation(() => { n += 1; return (n * 0.618) % 1; });
      resetGame('new', { tutorial, niche: 'Fashion', trait: 'thrifty', handle: '@same' });
      const start = n;
      for (let d = 0; d < 5; d++) { startAction('convenience-store', 'auto'); settle(); endDay(); }
      spy.mockRestore();
      return n - start;
    };
    expect(run({ tips: true, coldOpen: 'seen' })).toBe(run({ tips: false, coldOpen: 'seen' }));
  });
});

// M11 S1 (v0.7): people, bond, follows, the rival by body, the Best Friend, save v7.
import { lean } from './personality';
import { describe, expect, it } from 'vitest';
import { PEOPLE, personCharacter } from '../data/people';
import { unknownPieces } from '../character/characterAssets';
import { CREATORS } from '../data/creators';
import { BEST_FRIEND_START } from '../config/socialConfig';
import { deserialize } from './save';
import { createInitialState } from './store';
import { addBond, bestFriendPerson, bondLevel, castText, isMutual, rivalPerson, roleOf, setFollow, stanceOf } from './social';
import { rivalFor } from './feed';
import type { GameState } from './types';


const asMale = (s: GameState): GameState => ({ ...s, look: { ...s.look, body: 'masculine' } });

describe('M11 · people', () => {
  it('every person has a unique id and handle, and a look the Neon rig can draw', () => {
    expect(new Set(PEOPLE.map((p) => p.id)).size).toBe(PEOPLE.length);
    expect(new Set(PEOPLE.map((p) => p.account.handle)).size).toBe(PEOPLE.length);
    expect(PEOPLE.length).toBeLessThanOrEqual(40);
    for (const p of PEOPLE) {
      expect(p.look, p.id).toBeTruthy();
      expect(unknownPieces(personCharacter(p)), p.id).toEqual([]); // M12-4: drawn by the Neon rig (v0.6 retired)
    }
  });

  it('the v0.6 creators keep their handles and reputation bands', () => {
    const band = (id: string) => CREATORS.find((c) => c.id === id)!.repBand;
    expect(band('sasha')).toBe('Controversial');
    expect(band('lena')).toBe('Beloved');
    expect(band('rage-streamer')).toBe('Infamous');
    expect(CREATORS.filter((c) => c.inRotation).map((c) => c.id).sort()).toEqual(['june', 'lena', 'nova', 'priya', 'rio', 'theo']);
  });
});

describe('M11 · the rival and the Best Friend (lead, Dec 17: the same for every player)', () => {
  it('every player has Sasha and Brian, whatever the body or niche', () => {
    const s = createInitialState('new');
    expect(rivalFor(s).id).toBe('sasha');
    expect(bestFriendPerson(s).id).toBe('brian');
    const m = asMale({ ...s, player: { ...s.player, niche: 'Gaming' } });
    expect(rivalFor(m).id).toBe('sasha');
    expect(bestFriendPerson(m).id).toBe('brian');
    expect(roleOf(m, 'sasha')).toBe('rival');
    expect(roleOf(m, 'simon')).toBeNull();
  });

  it("event text names the player's own rival, with the right pronouns", () => {
    const s = createInitialState('new');
    const text = '{rival} says you copied {rival.him}. {rival.His} followers agree with {rival.hers} story; {rival.she} posted {rival.handle}.';
    expect(castText(s, text)).toBe('Sasha says you copied her. Her followers agree with hers story; she posted @sasha.slays.');
    expect(castText(asMale(s), text)).toBe(castText(s, text));
  });

  it('the Best Friend starts as a Close friend and a mutual follow', () => {
    const s = createInitialState('new');
    expect(bondLevel(s.social.bonds.brian.score)).toBe('Close friend');
    expect(s.social.bonds.brian.score).toBe(BEST_FRIEND_START);
    expect(isMutual(s, 'brian')).toBe(true);
    expect(isMutual(s, 'june')).toBe(false);
  });

  it("the feud's flags become the rival's stance", () => {
    const s = createInitialState('new');
    expect(stanceOf(s, 'sasha')).toBeNull();
    expect(stanceOf({ ...s, flags: ['feud:sasha'] }, 'sasha')).toBe('feud');
    expect(stanceOf({ ...s, flags: ['ally:sasha'] }, 'sasha')).toBe('ally');
    expect(stanceOf({ ...s, flags: ['feud:sasha', 'ally:sasha'] }, 'sasha')).toBe('frenemy');
    expect(stanceOf(addBond({ ...s, flags: ['feud:sasha'] }, 'sasha', -40), 'sasha')).toBe('nemesis');
  });
});

describe('M11 · bond and follows', () => {
  it('levels follow the brief (S-D1)', () => {
    expect([-30, -29, -5, -4, 4, 5, 14, 15, 29, 30].map(bondLevel)).toEqual([
      'Enemy', 'Disliked', 'Disliked', 'Stranger', 'Stranger', 'Acquainted', 'Acquainted', 'Friend', 'Friend', 'Close friend',
    ]);
  });

  it('Charming speeds up gains (×1.5) but not losses; history keeps the reason; the scale ends at ±100', () => {
    const s = createInitialState('new');
    const c = { ...s, player: { ...s.player, trait: 'charming' } };
    expect(addBond(c, 'june', 2, 'Liked').social.bonds.june.score).toBe(3);
    expect(addBond(c, 'june', -2).social.bonds.june.score).toBe(-2);
    expect(addBond(s, 'june', 2, 'You collabbed').social.bonds.june.history[0]).toEqual({ day: s.player.day, text: 'You collabbed', delta: 2 });
    expect(addBond(s, 'june', 500).social.bonds.june.score).toBe(100);
  });

  it('follows are stored once; mutual is read from both directions', () => {
    let s = createInitialState('new');
    s = setFollow(s, 'me', 'june', true);
    expect(isMutual(s, 'june')).toBe(false);
    s = setFollow(s, 'june', 'me', true);
    expect(isMutual(s, 'june')).toBe(true);
    s = setFollow(s, 'me', 'june', false);
    expect(isMutual(s, 'june')).toBe(false);
    expect(s.player.fans).toBe(createInitialState('new').player.fans);
  });
});

describe('M11 · save version 7', () => {
  const v6 = (body: string, rapport: Record<string, number>) => {
    const s = createInitialState('new');
    const { social: _s, ...old } = { ...s, look: { ...s.look, body } };
    return JSON.stringify({ v: 6, savedAt: '', state: { ...old, flaunt: { ...s.flaunt, rapport } } });
  };

  it('rapport becomes bond with the same numbers, and the Best Friend arrives', () => {
    const s = deserialize(v6('female', { june: 5, priya: 15, sasha: 2 }))!;
    expect(s.social.bonds.june.score).toBe(5);
    expect(s.social.bonds.priya.score).toBe(15);
    expect(s.social.bonds.sasha.score).toBe(2);
    expect(s.social.bonds.brian.score).toBe(BEST_FRIEND_START); // v9: Beth's bond passes to Brian
    expect(s.social.bonds.beth).toBeUndefined();
    expect('rapport' in s.flaunt).toBe(false);
  });

  it("a male player's rapport with Sasha comes back to Sasha (v7 gave it to Simon; v9 makes Sasha everyone's rival)", () => {
    const s = deserialize(v6('male', { sasha: 15 }))!;
    expect(s.social.bonds.sasha.score).toBe(15);
    expect(s.social.bonds.simon).toBeUndefined();
    expect(rivalPerson(s).id).toBe('sasha');
    expect(isMutual(s, 'brian')).toBe(true);
  });
});

describe('M11 S2 · following', () => {
  const base = () => {
    const s = createInitialState('new');
    return { ...s, player: { ...s.player, fans: 900, haters: 100, day: 10 }, flaunt: { ...s.flaunt, creators: { ...s.flaunt.creators, june: { followers: 4_000, lastPostDay: 0, captionIndex: 0 } } } };
  };

  it('follow-back chance follows S-D7: 15% at a quarter, 35% at half, 60% at three quarters, at most 90%', async () => {
    const { followBackChance } = await import('./network');
    const at = (followers: number) => {
      const s = base();
      // June is Relatable, like a new player, so reputation takes nothing off.
      return followBackChance({ ...s, player: { ...s.player, fans: followers, haters: 0 } }, 'june');
    };
    expect(at(1_000)).toBeCloseTo(0.15 * lean('june', 'follow'));
    expect(at(2_000)).toBeCloseTo(0.35 * lean('june', 'follow'));
    expect(at(3_000)).toBeCloseTo(0.6 * lean('june', 'follow'));
    expect(at(1_000_000)).toBeCloseTo(0.9);
    const far = base();
    expect(followBackChance({ ...far, player: { ...far.player, fans: 2_000, haters: 0, reputationBand: 'Infamous' } }, 'june')).toBeLessThan(at(2_000));
  });

  it('the Morning answers: follow-backs come by chance and leave a moment; the rival never follows unless allied', async () => {
    const { morningNetwork } = await import('./network');
    let s: GameState = setFollow(base(), 'me', 'june', true);
    s = { ...s, player: { ...s.player, fans: 100_000 }, social: { ...s.social, considerOn: { june: 10 } } };
    s = morningNetwork(s);
    expect(isMutual(s, 'june')).toBe(true);
    expect(s.social.moments?.find((m) => m.who === 'june')).toMatchObject({ kind: 'followedBack' });
    let r: GameState = setFollow(base(), 'me', 'sasha', true);
    r = morningNetwork({ ...r, player: { ...r.player, fans: 10_000_000 }, social: { ...r.social, considerOn: { sasha: 10 } } });
    expect(isMutual(r, 'sasha')).toBe(false);
  });

  it('like-backs come only from mutual follows; collabs need Mutual or Friend (and Rising)', async () => {
    const { collabOdds } = await import('./flaunt');
    let s: GameState = { ...base(), player: { ...base().player, fans: 9_000, haters: 1_000 } };
    s = { ...s, social: { ...s.social, bonds: { ...s.social.bonds, june: { score: 10, history: [] } } } };
    expect(collabOdds(s, 'june').reason).toBe('Mutuals or friends only');
    s = setFollow(setFollow(s, 'me', 'june', true), 'june', 'me', true);
    expect(collabOdds(s, 'june').allowed).toBe(true);
    s = { ...s, social: { ...s.social, bonds: { ...s.social.bonds, priya: { score: 15, history: [] } } } };
    expect(collabOdds(s, 'priya').allowed).toBe(true);
  });
});

describe('M11 S3 · networking pays, and the Inbox', () => {
  const base = () => {
    const s = createInitialState('new');
    return { ...s, player: { ...s.player, fans: 9_000, haters: 1_000, day: 20 }, flaunt: { ...s.flaunt, creators: { ...s.flaunt.creators, june: { followers: 20_000, lastPostDay: 0, captionIndex: 0 }, lux: { followers: 4_000, lastPostDay: 0, captionIndex: 0 } } } };
  };

  it('a collab partner lifts discovery by size, at most ×2; a low-reputation partner adds haters, Heat and engagement (S-D4)', async () => {
    const { assessPost } = await import('./performance');
    const { DEFAULT_OPTIONS } = await import('./commands');
    const { PARTNER_EFFECT } = await import('../config/socialConfig');
    const mode = { kind: 'auto' } as const;
    const plain = assessPost(base(), 'collab', DEFAULT_OPTIONS, mode);
    const withJune = { ...base(), flaunt: { ...base().flaunt, collab: { creatorId: 'june', untilDay: 21 } } };
    expect(assessPost(withJune, 'collab', DEFAULT_OPTIONS, mode).factors.find((f) => f.id === 'partner')?.value).toBe(PARTNER_EFFECT.max);
    const withLux = { ...base(), flaunt: { ...base().flaunt, collab: { creatorId: 'lux', untilDay: 21 } } };
    const lux = assessPost(withLux, 'collab', DEFAULT_OPTIONS, mode);
    expect(lux.factors.find((f) => f.id === 'partner')?.value).toBeCloseTo(1 + 0.5 * 4_000 / 10_000);
    // Lux is Infamous: more haters, an Outrage entry and a lift on the whole post.
    expect(lux.expected.haterShare).toBeGreaterThan(plain.expected.haterShare);
    expect(lux.heat.some((h) => h.label.includes('Collab with'))).toBe(true);
    expect(lux.factors.find((f) => f.id === 'partner-buzz')?.value).toBe(PARTNER_EFFECT.byBand.Infamous!.engagement);
  });

  it('a fall to Controversial costs Beloved followers (mutuals write) and draws Controversial ones (S-D8)', async () => {
    const { bandShiftNetwork } = await import('./network');
    let s: GameState = base();
    for (const id of ['priya', 'lena', 'hana', 'imani', 'kofi', 'bea']) s = setFollow(s, id, 'me', true);
    // The player follows three of them back: only those mutuals explain why they leave (Dec 17).
    for (const id of ['priya', 'hana', 'kofi']) s = setFollow(s, 'me', id, true);
    s = { ...s, player: { ...s.player, reputationBand: 'Controversial' } };
    const after = bandShiftNetwork(s, 'Relatable');
    const left = ['priya', 'lena', 'hana', 'imani', 'kofi', 'bea'].filter((id) => !after.social.follows.some(([f, t]) => f === id && t === 'me'));
    expect(left.length).toBeGreaterThan(0);
    expect(after.social.inbox?.filter((m) => m.kind === 'unfollow').map((m) => m.from).sort()).toEqual(left.filter((id) => ['priya', 'hana', 'kofi'].includes(id)).sort());
    // Getting better, or staying above Controversial, changes nothing.
    const mild: GameState = { ...s, player: { ...s.player, reputationBand: 'Relatable' } };
    expect(bandShiftNetwork(mild, 'Beloved')).toBe(mild);
    expect(bandShiftNetwork(s, 'Infamous')).toBe(s);
  });

  it('replies change the bond; a misclick follows the Best Friend again; turning a request down clears it', async () => {
    const { replyToMessage, repliesFor, threads, unreadThreads } = await import('./inbox');
    const { toggleFollow } = await import('./network');
    const { updateState, getState } = await import('./store');
    const setState = (f: (s: GameState) => GameState) => updateState(f);
    setState(() => base());
    const bff = bestFriendPerson(getState()).id;
    toggleFollow(bff);
    const m = getState().social.inbox![0];
    expect(m).toMatchObject({ from: bff, kind: 'bffUnfollowed' });
    expect(unreadThreads(getState())).toBe(1);
    expect(repliesFor(getState(), m).map((r) => r.id)).toEqual(['misclick', 'phase']);
    replyToMessage(m.id, 'misclick');
    expect(getState().social.follows.some(([f, t]) => f === 'me' && t === bff)).toBe(true);
    expect(threads(getState())[0].last.picked).toBe('misclick');
    // A request: "Can't this time" takes it off the Goals board and costs a little bond.
    setState((s) => ({ ...s, progress: { ...s.progress, request: { id: 'june-park', until: 24, pay: 35 } } }));
    const { sendMessage } = await import('./inbox');
    setState((s) => sendMessage(s, 'june', 'request', ['park?'], 'june-park'));
    const req = getState().social.inbox![0];
    replyToMessage(req.id, 'cantNow');
    expect(getState().progress.request).toBeNull();
    expect(getState().social.bonds.june.score).toBe(-1);
  });
});

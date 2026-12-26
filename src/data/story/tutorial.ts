// ─────────────────────────────────────────────────────────────
// BRIAN'S TUTORIAL (M13, plan step 4): the steps of days 1–3, in order.
// Text and targets only; game/tutorial.ts moves from step to step.
//
//   lines     – Brian's run when the step starts (at most 5, ~110 characters each)
//   tips      – the TipStrip while the player does the thing; `at` names the pointer target it sits by
//   pointer   – data-tut targets, in the order the pointer visits them. The deepest one on screen is lit; everything else is
//               dark and can't be tapped (ADR-091), so start each list with a target that is always there (nav.…)
//   after     – a run when the step is done (D1-5's "Stars = …", D1-8, D3-1)
//   replies   – reply buttons on the run's last line
//   done      – the signal that finishes the step (see SIGNALS in game/tutorial.ts)
//
// Faces are rig expressions (data/character.ts EXPRESSIONS); unset = 'smile'.
// Tokens: {player.handle}, {rival}, {rival.handle}, {player.she}…, {yacht}.
//
// SAFE TO EDIT: every line is a PLACEHOLDER (the lead writes Brian).
// One line per stop: a step with several pointer targets gives each its own
// tip (`at`), so Brian never repeats himself as the player moves on.
// Ids, `done` and `pointer` are read by code: change them with the developer.
// ─────────────────────────────────────────────────────────────

export type TutorialStepId =
  | 'd1.wake' | 'd1.bar' | 'd1.action' | 'd1.firstPost' | 'd1.composer' | 'd1.minigame' | 'd1.flaunt' | 'd1.reading'
  | 'd1.job' | 'd1.card' | 'd1.free' | 'd1.night' | 'd1.tally'
  | 'd2.goals' | 'd2.gift' | 'd2.map' | 'd2.follow' | 'd2.free' | 'd2.invite'
  | 'd3.hangout' | 'd3.notBooked' | 'd3.letGo' | 'd3.chapter';

export type BrianLine = { text: string; face?: string };
export type TipLine = { text: string; at?: string };
export type DialogueReply = { id: string; label: string; answer?: string };

export type TutorialStep = {
  id: TutorialStepId;
  day: 1 | 2 | 3;
  /** A short name for Settings › Guide. */
  title: string;
  lines: BrianLine[];
  /** Replaces line 1 when the player skipped the cold open (D1-1). */
  skippedFirst?: BrianLine;
  replies?: DialogueReply[];
  tips?: TipLine[];
  pointer?: string[];
  after?: BrianLine[];
  done: string;
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  // ── Day 1 ──
  {
    id: 'd1.wake', day: 1, title: 'Wake up', done: 'reply',
    lines: [
      { text: 'Good god, what the heck happened?? I was chilling and saw that crazy clip of you. Are you good bro??', face: 'shocked' },
      { text: 'Don\'t open the comments. …you opened the comments.', face: 'pout' },
      { text: '40 MILLION views. 40 million people know your face and not your name. Iconic. Terrible, but iconic.' },
      { text: 'And the one who posted it? {rival.handle}. Made 10K followers off your swim.', face: 'bored' },
      { text: 'So here\'s the plan: we make them watch something YOU made. Comeback tour starts now.', face: 'happy' },
    ],
    skippedFirst: { text: 'Morning, sunshine. Quick recap since you were half drowned: Royale\'s yacht, the champagne, you, over the rail. Someone filmed it.' },
    replies: [{ id: 'go', label: 'Let\'s do it.' }, { id: 'sleep', label: 'Can I go back to sleep?', answer: 'Absolutely not. Up. UP.' }],
  },
  {
    // v0.9 (ADR-097): the numbers at the top, one by one, with the bubble's Next.
    id: 'd1.bar', day: 1, title: 'Your numbers', done: 'bar',
    pointer: ['status.followers', 'status.cash', 'status.heat', 'status.day'],
    lines: [],
    tips: [
      { at: 'status.followers', text: 'Followers: everyone who sees your posts. Fans like you, haters don\'t. More followers open better jobs, places and deals.' },
      { at: 'status.cash', text: 'Cash: what you live on. Every part of the day costs a little, so earn some with jobs. Below zero, you\'re in debt.' },
      { at: 'status.heat', text: 'Heat: how much trouble you\'re in. Spicy posts raise it, answering comments at night cools it. If it gets too high, things go wrong.' },
      { at: 'status.day', text: 'The day. You have four parts to fill: Morning, Afternoon, Evening and Night.' },
    ],
  },
  {
    id: 'd1.action', day: 1, title: 'Your day', done: 'open:action', pointer: ['nav.action'],
    lines: [{ text: 'Every day has four slots: Morning, Afternoon, Evening, Night. Everything you do eats one. Hit Action.' }],
    tips: [{ at: 'nav.action', text: 'Action. This one.' }],
  },
  {
    id: 'd1.firstPost', day: 1, title: 'Your first post', done: 'open:composer', pointer: ['nav.action', 'action.tab.content', 'action.content.photo'],
    lines: [{ text: 'Content makes posts. Posts make followers. Start with a Photo, it\'s one slot.' }],
    tips: [{ at: 'nav.action', text: 'Open Action.' }, { at: 'action.tab.content', text: 'Content tab.' }, { at: 'action.content.photo', text: 'Photo. Tap it. Trust the process.' }],
  },
  {
    id: 'd1.composer', day: 1, title: 'Making a post', done: 'create',
    pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.place', 'composer.pose', 'composer.face', 'composer.tone', 'composer.create'],
    lines: [],
    tips: [
      { at: 'nav.action', text: 'Back to Action. That photo won\'t take itself.' },
      { at: 'action.content.photo', text: 'Photo. This one.' },
      { at: 'composer.place', text: 'Where you shoot changes who sees it. Home\'s fine. The bakery smell is free branding.' },
      { at: 'composer.pose', text: 'Every card is a pose, and that\'s you doing it. Find your angle.' },
      { at: 'composer.face', text: 'Pick a face. Not the drowning one.' },
      { at: 'composer.tone', text: 'Wholesome, neutral or spicy. Spicy goes further… and brings the haters.' },
      { at: 'composer.create', text: 'Happy? Smash Create.' },
    ],
  },
  {
    id: 'd1.minigame', day: 1, title: 'The mini-game', done: 'result',
    // Only seen after backing out of the mini-game: the way back in.
    pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.create'],
    lines: [{ text: 'Mini-game! Tap when it lines up. You can\'t fail, you just do better or worse. Like life.' }],
    tips: [
      { at: 'nav.action', text: 'Cold feet? Back to Action.' },
      { at: 'action.content.photo', text: 'Photo. We\'re doing this.' },
      { at: 'composer.create', text: 'Smash Create.' },
    ],
    after: [{ text: 'Stars = how well it went. Auto-post skips the game for a bit less. No judgement. Some judgement.' }],
  },
  {
    id: 'd1.flaunt', day: 1, title: 'It\'s up', done: 'open:flaunt', pointer: ['nav.flaunt'],
    lines: [{ text: 'IT\'S UP. Go look! I liked it first, obviously. Day one fan.', face: 'delighted' }],
    tips: [{ at: 'nav.flaunt', text: 'Flaunt. Your post is in there.' }],
  },
  {
    id: 'd1.reading', day: 1, title: 'Reading Flaunt', done: 'close:flaunt', pointer: ['nav.flaunt', 'panel.close'],
    lines: [{ text: 'Fans, haters and bots. You\'ll sort them out tonight.' }],
    tips: [
      { at: 'nav.flaunt', text: 'One more look. Flaunt.' },
      { at: 'panel.close', text: 'Seen enough? Close Flaunt up here.' },
    ],
  },
  {
    id: 'd1.job', day: 1, title: 'Your first job', done: 'job', pointer: ['nav.action', 'action.tab.jobs', 'action.job.first', 'action.job.go'],
    lines: [
      { text: 'Rent\'s free, I\'m not charging you. Food though? Food costs money.' },
      { text: 'Living costs come out every slot. Jobs pay. Posts mostly don\'t. Yet.' },
    ],
    tips: [
      { at: 'nav.action', text: 'Back to Action. We\'re getting you paid.' },
      { at: 'action.tab.jobs', text: 'Jobs tab. Not the temp agency though. You\'re… not on their list anymore.' },
      { at: 'action.job.first', text: 'This one. They\'ll take anybody.' },
      { at: 'action.job.go', text: 'Manual plays a mini-game and pays a bit more. Automatic is quick.' },
    ],
  },
  {
    id: 'd1.card', day: 1, title: 'A story card', done: 'card',
    lines: [],
    tips: [{ text: 'Shift\'s done. Something always happens after one. Keep going.' }],
    after: [{ text: 'That\'s a story card. Stuff like that pops up between actions. Two or three choices, and the arrows show which way things go.' }],
  },
  {
    id: 'd1.free', day: 1, title: 'A free slot', done: 'slot',
    lines: [{ text: 'This slot\'s all yours. Post again, nap, whatever. I\'m not your mom.' }],
  },
  {
    id: 'd1.night', day: 1, title: 'Night', done: 'moderated', pointer: ['day.moderate'],
    lines: [
      { text: 'Night. Comments pile up while you sleep. It\'s a whole thing.' },
      { text: 'Moderate = block the haters, reply to the fans, like the nice ones. Keeps Heat down.' },
    ],
    tips: [{ at: 'day.moderate', text: 'Moderate\'s here. Auto does it for less. Skip it and the haters multiply.' }],
  },
  {
    id: 'd1.tally', day: 1, title: 'The tally', done: 'day',
    lines: [],
    tips: [
      { at: 'tally.followers', text: 'The number that matters.' },
      { at: 'tally.cash', text: 'Money in, minus living costs. Stay above zero. Please.' },
      { at: 'tally.heat', text: 'How much people are talking. Too much = trouble.' },
    ],
    after: [{ text: 'Proud of you, fr. Sleep. Tomorrow we make you look less like a drowned waiter.', face: 'happy' }],
  },

  // ── Day 2: the things that cost no slots ──
  {
    id: 'd2.goals', day: 2, title: 'Goals', done: 'close:goals', pointer: ['status.menu', 'status.goals', 'panel.close'],
    lines: [{ text: 'Morning!! New thing: we have goals now. Very responsible of us.', face: 'happy' }],
    tips: [
      { at: 'status.menu', text: 'Goals live in the Menu.' },
      { at: 'status.goals', text: 'Goals. Right here. There\'s always a few to chase.' },
      { at: 'panel.close', text: 'Got it? Close it, let\'s move.' },
    ],
  },
  {
    id: 'd2.gift', day: 2, title: 'A gift', done: 'giftWorn', pointer: ['studio.character', 'style.gift.slot', 'style.gift'],
    lines: [
      { text: 'Also. I got you something from the thrift shop.' },
      { text: 'It\'s not cursed. Probably.', face: 'smug' },
    ],
    tips: [
      { at: 'studio.character', text: 'Style. Time to get changed.' },
      { at: 'style.gift.slot', text: 'This one. Open it.' },
      { at: 'style.gift', text: 'THERE it is. Put it on.' },
      { at: 'style.wardrobe', text: 'Everything you own lives here. Buying happens at the shops.' },
    ],
  },
  {
    id: 'd2.map', day: 2, title: 'The Map', done: 'close:store:clothing', pointer: ['nav.map', 'map.clothing', 'map.chip.clothing', 'store.close'],
    lines: [{ text: 'Shops are on the Map. Just look, you don\'t have to buy anything.' }],
    tips: [
      { at: 'nav.map', text: 'Map. This one.' },
      { at: 'map.clothing', text: 'Clothing store. Window shopping is free.' },
      { at: 'map.chip.clothing', text: 'Clothes. Window shopping is free.' },
      { at: 'store.close', text: 'Basic, Trendy, Designer… Designer is for later. MUCH later. Seen it? Close it.' },
    ],
  },
  {
    id: 'd2.follow', day: 2, title: 'Following people', done: 'follow2', pointer: ['nav.flaunt', 'flaunt.tab.discover', 'flaunt.follow'],
    lines: [
      { text: 'Last thing: people. Follow a couple of creators.' },
      { text: 'Follow someone and they might follow back. Follow each other = mutuals, and mutuals like each other\'s posts.' },
    ],
    tips: [
      { at: 'nav.flaunt', text: 'Open Flaunt.' },
      { at: 'flaunt.tab.discover', text: 'Discover tab.' },
      { at: 'flaunt.follow', text: 'Try these two. They\'re nice. Mostly.' },
    ],
  },
  {
    id: 'd2.free', day: 2, title: 'Your day', done: 'tally',
    lines: [{ text: 'That\'s it for today. Slots are yours. Go wild (responsibly).' }],
  },
  {
    id: 'd2.invite', day: 2, title: 'An invite', done: 'inviteReply', pointer: ['nav.flaunt', 'flaunt.tab.inbox', 'inbox.thread', 'inbox.reply'],
    lines: [],
    tips: [
      { at: 'nav.flaunt', text: 'I sent you something 👀 Open Flaunt.' },
      { at: 'flaunt.tab.inbox', text: 'Inbox. Right there.' },
      { at: 'inbox.thread', text: 'That\'s me. Open it.' },
      { at: 'inbox.reply', text: 'Say yes. I mean, you can say no. Say yes.' },
    ],
  },

  // ── Day 3: hangouts, then let go ──
  {
    id: 'd3.hangout', day: 3, title: 'Hanging out', done: 'hangout', pointer: ['nav.action', 'action.tab.hangouts', 'action.hangout.booked', 'action.hangout.spot'],
    lines: [{ text: 'Hangouts: a slot with someone. No followers, it\'s life, not content. Bonds go up, Burnout goes down.' }],
    tips: [
      { at: 'nav.action', text: 'Action again.' },
      { at: 'action.tab.hangouts', text: 'Hangouts tab.' },
      { at: 'action.hangout.booked', text: 'There I am. Pick me.' },
      { at: 'action.hangout.spot', text: 'That\'s us! Park walk. Pastries are on me.' },
    ],
    after: [{ text: 'See? Not everything has to be a post.', face: 'happy' }],
  },
  {
    id: 'd3.notBooked', day: 3, title: 'Hanging out', done: 'open:hangouts', pointer: ['nav.action', 'action.tab.hangouts'],
    lines: [{ text: 'Hangouts: a slot with someone. No followers, it\'s life, not content. Bonds go up, Burnout goes down.' }],
    tips: [{ at: 'nav.action', text: 'Action again.' }, { at: 'action.tab.hangouts', text: 'Hangouts tab. Have a look.' }],
  },
  {
    id: 'd3.letGo', day: 3, title: 'On your own', done: 'run',
    lines: [{ text: 'Alright. I\'ll stop hovering. You know where to find me (the kitchen).' }],
  },
  {
    id: 'd3.chapter', day: 3, title: 'Chapter 1', done: 'chapter',
    lines: [],
  },
];

/** Said when something else is in front of the step's target and has to be closed first. */
export const CLOSE_FIRST = 'Close this first.';

export function findTutorialStep(id: string): TutorialStep | undefined {
  return TUTORIAL_STEPS.find((s) => s.id === id);
}

/** Brian's invite at the end of day 2 (D2-6): a park walk on day 3. */
export const TUTORIAL_INVITE = {
  spot: 'park',
  text: 'park walk tomorrow? free. you need air that isn\'t seawater lol',
  replies: [
    { id: 'in', label: 'I\'m in', answer: 'yay. bring your appetite, i\'m bringing pastries', book: true },
    { id: 'notTomorrow', label: 'Not tomorrow', answer: 'Fine. More pastries for me.' },
  ],
};

/** The scripted first comments on the player's first post (D1-6); they replace the first generated ones. */
export const FIRST_POST_COMMENTS = [
  { author: '@just.a.stranger', kind: 'fan' as const, text: 'WAIT is this {yacht}?? 😭😭' },
  { author: '@grow.fast.now', kind: 'bot' as const, text: '10K followers, check bio' },
];

/** The day-2 gift (D2-2, decision 6): one Basic piece for each body, "from the thrift shop". PLACEHOLDER picks. */
export const TUTORIAL_GIFT: Record<string, string> = { feminine: 'sundress', masculine: 'cardigan-vest', neutral: 'hoodie' };

/** {yacht} by body (decision 7: "Yacht Kid" is a placeholder; the lead names it). */
export const YACHT_NAME: Record<string, string> = { masculine: 'Yacht Guy', feminine: 'Yacht Girl', neutral: 'Yacht Kid' };

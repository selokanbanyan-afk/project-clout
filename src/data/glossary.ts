// ─────────────────────────────────────────────────────────────
// GLOSSARY (v0.9, ADR-098): what an icon or a number means, shown when the
// player points at it, taps it or holds it (components/PopTips.tsx).
// The key is the icon's label as it stands in the interface (<Stat label>,
// or a title up to its first ":" or "("). A label without an entry just shows itself.
// PLACEHOLDER text; SAFE TO EDIT. One short sentence: what it is, what it does.
// ─────────────────────────────────────────────────────────────

export const GLOSSARY: Record<string, string> = {
  Fans: 'Followers who like you. They like your posts and stay.',
  Haters: 'Followers who don\'t like you. They count as followers, but they make your reputation worse.',
  Followers: 'Fans and haters together. More followers open new jobs, places and deals.',
  Cash: 'What you live on. Every day costs a little. Below zero, you\'re in debt.',
  Likes: 'How many people liked the post. More likes bring more followers.',
  'Expected likes': 'About how many likes this post will get.',
  Views: 'How often the video was watched. From 5,000 followers, videos earn money from views.',
  Comments: 'What people wrote under the post. You answer them at night.',
  Heat: 'How much trouble you\'re in. If it gets too high, bad things happen. Moderating at night lowers it.',
  'Cools Heat': 'Lowers your Heat, so less can go wrong.',
  'Burnout Heat cooled': 'Rest lowers Burnout, the part of your Heat that comes from working too much.',
  Slot: 'The part of the day this takes. You have four a day.',
  Slots: 'How many parts of the day this takes. You have four a day.',
  Bond: 'How close you are to this person. Friends make collabs with you and do you favours.',
  Money: 'What you earn or pay.',
  Pay: 'What you earn for this job.',
  Stars: 'How well the mini-game went. More stars, better result.',
  Popular: 'The chance that many more people than usual see this post.',
  Viral: 'The chance that the whole site sees this post.',
  'Viral chance': 'The chance that the whole site sees this post.',
  Tokens: 'You get these from goals and from boxes. Swap them for items in the mystery van.',
  'Niche affinity': 'How well this kind of post suits your niche. More dots, more likes.',
  'Waiting comments': 'Comments on today\'s posts that nobody has answered yet.',
  'Can turn haters into fans': 'If you answer well, some haters start to like you.',
};

// ─────────────────────────────────────────────────────────────
// EVENT LIBRARY (Milestone 4, approved Dec 14: 72+ new cards,
// "funny, not cruel" with a little more bite, and two 3-beat
// event stories). PLACEHOLDER WRITING: every card is meant to be
// rewritten by the team; the rules around it are what's tested.
//
//   Chance     49 cards: 25 opportunity / comedy, 24 trouble
//              (Outrage 7, Legal 6, Obsession 5, Burnout 6)
//   Stat       9 cards (SD 9.7, plus "Getting noticed" at Heat 25)
//   Meltdown   7 cards (SD 3.9; Ratio'd to the Moon is the 8th)
//   Scheduled  6 cards (SD 9.6, year 1 for everyone and Fashion)
//   Stories    2 × 3 beats: The Cursed Thrift Jacket, Grandma Joins Flaunt
//
// Sizes: fans / haters 1–3 (▲ to ▲▲▲), negative for ▼ (see events.ts).
// SAFE TO EXPERIMENT with any text, size or weight.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });

// ── Chance: opportunity and comedy (25) ──────────────────────

const OPPORTUNITY: GameEvent[] = [
  {
    id: "thrift-goldmine", category: "chance", mood: "opportunity", title: "Thrift Store Goldmine", cast: "A very confused cashier", expression: "Delighted",
    story: "A designer jacket, mislabelled, $4. The cashier shrugs: \"it was in the costume bin\". You can hear your rent getting paid.", reactsTo: ["risk:location", "trend:"],
    choices: [
      ch("Post the find", "\"FOUR DOLLARS?? i hate it here 😭\" Everyone wants the address.", { size: { fans: 2 } }),
      ch("Resell it quietly", "You make rent. A thrift account spots the label in your story: \"gatekeeper behaviour fr\".", { change: { money: 60 }, size: { haters: 1 } }),
    ],
  },
  {
    id: "pigeon-supermodel", category: "chance", mood: "comedy", title: "The Pigeon Who Owned the Runway", cast: "One extremely confident pigeon", expression: "Shocked",
    story: "Mid-shoot, a pigeon struts through your frame like it's closing a show in Milan. It looks better than you.", reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch("Make the pigeon famous", "Top comment: \"pigeon ate and left no crumbs\". Second: \"who's the human\".", { size: { fans: 2 }, rolled: { bad: { outcome: "The pigeon gets its own fan account. It passes you by Thursday. \"sorry i'm only here for the bird\".", size: { fans: -1 } }, unique: { outcome: "The pigeon becomes your mascot. \"is bird coming back??\" under every post.", size: { fans: 3 }, flag: "mascot:pigeon" } } }),
      ch("Crop it out", "A clean shot. Nobody will ever know. You will know.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "accidental-flashmob", category: "chance", mood: "comedy", title: "Accidental Flash Mob", cast: "Forty strangers with a speaker", expression: "Shocked",
    story: "You started a little dance for a video. Someone hit play on a speaker. Now forty people are doing it and a bus has stopped.", reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch("Lead the mob", "\"not the bus just STOPPING 💀\" You go viral-ish. The driver does not.", { change: heat(4, "Legal"), size: { fans: 2 }, rolled: { bad: { outcome: "Someone knocks over a fruit stall. Top comment: \"justice for the mangoes\".", change: heat(8, "Legal"), size: { fans: -1, haters: 1 } } } }),
      ch("Slip away", "You leave forty people dancing without a leader. They are fine. They didn't need you.", {}),
    ],
  },
  {
    id: "tiny-duet", category: "chance", mood: "opportunity", title: "A 12-Follower Account Duets You", cast: "A very small, very earnest creator", expression: "Happy",
    story: "A tiny account duets your post with a sincere tribute. It is badly lit. It has heart. The internet is watching what you do next.", reactsTo: ["content:short-video", "content:photo"],
    choices: [
      ch("Duet them back", "\"protect this kid at all costs\". Their 12 followers become 3,000. Some stay for you.", { size: { fans: 2 } }),
      ch("Scroll past", "Someone posts \"they saw it and ignored it 💀\". It gets more likes than your last three posts.", { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "wrong-package", category: "chance", mood: "comedy", title: "The Wrong Package", cast: "A courier who is having a day", expression: "Smug",
    story: "A box arrives with a gifted outfit inside. The label says {rival.handle}. The outfit is your size. Finders keepers, technically.", niche: "Fashion",
    choices: [
      ch("Wear it first", "You post it before {rival.she} does. \"the AUDACITY. i'm obsessed\".", { change: heat(6, "Outrage"), size: { fans: 2, haters: 1 } }),
      ch("Forward it to {rival}", "{rival.She} thanks the courier, not you. Your fans clock it: \"the pettiness is crazy\".", { size: { fans: 1 } }),
    ],
  },
  {
    id: "called-it", category: "chance", mood: "opportunity", title: "You Called It", cast: "Your old post, smug", expression: "Smug",
    story: "A trend you rode last week has exploded. Someone digs up your post: \"no bc they were EARLY\".", reactsTo: ["trend:"],
    choices: [
      ch("Take a victory lap", "You quote-post yourself: \"told you\". Half the replies: \"ok prophet\". The rest: \"humble yourself\".", { size: { fans: 2, haters: 1 } }),
      ch("Stay humble", "\"Lucky timing!\" you say, lying beautifully.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "ironic-ugly", category: "chance", mood: "comedy", title: "Ironically Ugly", cast: "The comment section", expression: "Shocked",
    story: "Your most serious outfit is going viral because everyone thinks it's satire. One comment: \"the commitment to the bit 😭\".", niche: "Fashion", reactsTo: ["content:photo"],
    choices: [
      ch("Lean into the bit", "You announce a \"cursed fits\" series. You are now a comedian. You did not choose this.", { size: { fans: 2, haters: 1 } }),
      ch("Explain it was serious", "This is somehow worse. \"oh no. oh babe. no.\"", { size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "mirror-crack", category: "chance", mood: "comedy", title: "The Mirror Cracked", cast: "A mirror, formerly", expression: "Shocked",
    story: "Your mirror cracks mid-selfie with a sound like a sitcom laugh track. The photo, somehow, is the best you've ever taken.", reactsTo: ["content:photo"],
    choices: [
      ch("Post the cracked selfie", "\"bad luck never looked this good\". Superstitious followers unfollow. The rest scream.", { size: { fans: 2 }, rolled: { bad: { outcome: "Your next three posts flop. \"told u. seven years.\"", size: { fans: -1 } } } }),
      ch("Buy a new mirror", "You spend money to avoid a curse. Very adult.", { change: { money: -30 } }),
    ],
  },
  {
    id: "fashion-student", category: "chance", mood: "opportunity", title: "A Fashion Student Needs a Model", cast: "A sleep-deprived design student", expression: "Happy",
    story: "A student's final collection needs a model by tomorrow. The fabric is mostly zip ties. Their eyes are mostly tears.", niche: "Fashion",
    choices: [
      ch("Model for them", "You look strange and important. \"i don't get it but i'm obsessed\".", { change: { money: -20 }, size: { fans: 2 }, rolled: { bad: { outcome: "A zip tie snaps mid-runway. The clip is everywhere: \"the outfit quit before i did 💀\".", size: { haters: 2 } }, unique: { outcome: "The student wins a national prize and tags you in every interview.", size: { fans: 3 }, flag: "friend:designer" } } }),
      ch("Politely decline", "They find someone else. That someone else gets a magazine feature. Cool. Cool cool cool.", {}),
    ],
  },
  {
    id: "laundromat-runway", category: "chance", mood: "comedy", title: "Laundromat Runway", cast: "Three aunties with opinions", expression: "Smug",
    story: "You do a runway walk between the washing machines for a video. Three aunties start scoring you out of ten. Loudly.", reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch("Let them judge", "You score a 4, a 6 and \"put a jacket on\". The video does numbers.", { size: { fans: 2 } }),
      ch("Ask them to stop", "They do not stop. They film you asking them to stop. Their video does better than yours.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "rain-shoot", category: "chance", mood: "opportunity", title: "Rain on the Shoot", cast: "A cloud with a grudge", expression: "Upset",
    story: "It starts pouring the second you set up. Every other creator ran inside. The light, though. The light is cinematic.", reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch("Shoot in the rain", "\"the rain is literally acting with you\". Moody, dramatic, a bit soggy.", { size: { fans: 2 }, rolled: { bad: { outcome: "The outfit is ruined, your phone is damp, and the photos look like a crime scene.", change: { money: -40 }, size: { fans: -1 } } } }),
      ch("Call it off", "You stay dry. Your feed stays the same.", {}),
    ],
  },
  {
    id: "creator-dinner", category: "chance", mood: "opportunity", title: "Invited to a Creator Dinner", cast: "Twelve creators and one ring light", expression: "Delighted", minTier: "Micro",
    story: "A creator dinner. Everyone filming everyone. The menu is \"seasonal foam\". The networking is real.",
    choices: [
      ch("Go and network", "You leave with two collab promises and a foam-related stomach ache.", { change: { money: -40 }, size: { fans: 2 }, rolled: { bad: { outcome: "You spill foam on a big creator. The clip is captioned \"who invited them 💀\".", change: { money: -40 }, size: { fans: -1, haters: 2 } } } }),
      ch("Stay home", "You watch everyone's stories from bed. The foam looked bad anyway.", {}),
    ],
  },
  {
    id: "laugh-sound", category: "chance", mood: "comedy", title: "Your Laugh Became a Sound", cast: "Fourteen thousand strangers", expression: "Shocked",
    story: "Your extremely ugly laugh from an old video is now a trending sound. People are lip-syncing to it at weddings.", reactsTo: ["content:short-video"],
    choices: [
      ch("Claim it proudly", "\"Original sound: me\". \"WAIT that's the laugh??\" People flock in.", { size: { fans: 3, haters: 1 } }),
      ch("Claim the royalties", "Flaunt pays you $40. Replies: \"bro is charging rent on a laugh\".", { change: { money: 40 }, size: { haters: 2 } }),
    ],
  },
  {
    id: "neighbour-cat", category: "chance", mood: "comedy", title: "The Neighbour's Cat Steals the Shoot", cast: "Biscuit, a cat with presence", expression: "Delighted",
    story: "Biscuit, the neighbour's cat, walks onto your set and lies on the outfit. Biscuit will not be moving. Biscuit knows angles.",
    choices: [
      ch("Shoot around Biscuit", "The internet now asks for Biscuit in every post. You are the support act.", { size: { fans: 2 } }),
      ch("Gently relocate Biscuit", "Biscuit relocates you instead. You have a scratch and no photos.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "meme-template", category: "chance", mood: "comedy", title: "You Became a Meme Template", cast: "The entire internet, photoshopping", expression: "Shocked",
    story: "A screenshot of your shocked face is now a meme template. It's being used for tax season, breakups and a cereal brand.",
    choices: [
      ch("Embrace the meme", "You repost the best ones. \"the tax season one sent me 😭\". Strangers know your face now.", { size: { fans: 3, haters: 2 } }),
      ch("Ask people to stop", "Requests to stop a meme are a meme. You are now two templates.", { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "day-one-post", category: "chance", mood: "comedy", title: "Your First Post Resurfaces", cast: "Past you, in a fedora", expression: "Upset",
    story: "Someone found your very first post. There is a fedora. There is a caption that says \"just vibing\". There are three likes, one of them from your mum.",
    choices: [
      ch("Own the cringe", "\"Look how far we've come.\" Top reply: \"the fedora arc was necessary\".", { size: { fans: 2 } }),
      ch("Delete it", "Deleting it is somehow more suspicious than the fedora.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "tailor-offer", category: "chance", mood: "opportunity", title: "The Tailor Who Saw Everything", cast: "A tailor with very strong hands", expression: "Happy", niche: "Fashion",
    story: "A local tailor offers free alterations for a month if you shout out the shop. They have seen your hems. They have concerns.",
    choices: [
      ch("Shout them out", "Your fits look sharper. Their shop gets a queue. Everyone wins except your old hems.", { change: { money: 30 }, size: { fans: 1 } }),
      ch("Say you're fine", "They look at your trousers for a long time and say \"okay\".", {}),
    ],
  },
  {
    id: "street-interview", category: "chance", mood: "opportunity", title: "Rate My Fit (Street Edition)", cast: "A street interviewer with a microphone", expression: "Smug", reactsTo: ["risk:location"],
    story: "A street-style account stops you: \"How much is your outfit?\" 400,000 people are about to watch you answer.",
    choices: [
      ch("Answer with confidence", "You deliver. The comments are fighting about your shoes, which is the dream.", { size: { fans: 2 }, rolled: { bad: { outcome: "You say \"about two grand\". It was a thrift fit. Someone finds the receipt photo.", size: { fans: -1, haters: 2 } }, unique: { outcome: "The account makes you a recurring guest. Every week. Forever.", size: { fans: 3 }, flag: "regular:street-interview" } } }),
      ch("Run away", "You sprint. \"why did they RUN 😭\" does better than any answer would have.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "mistaken-celebrity", category: "chance", mood: "comedy", title: "Mistaken for Someone Famous", cast: "A tourist with a selfie stick", expression: "Smug",
    story: "A tourist is convinced you're a famous actor. They want a selfie. Their whole family is coming over.",
    choices: [
      ch("Play along", "You sign a napkin with a name that isn't yours. It goes surprisingly well.", { size: { fans: 1 }, rolled: { bad: { outcome: "The actual actor sees the post. Their fans arrive: \"the delusion is crazy\".", size: { haters: 2 } } } }),
      ch("Correct them", "They take a photo anyway, \"just in case you're famous later\".", { size: { fans: 1 } }),
    ],
  },
  {
    id: "compliment-chain", category: "chance", mood: "opportunity", title: "The Compliment Chain", cast: "A comment section, unusually nice", expression: "Delighted",
    story: "Your comments turned into a chain of strangers complimenting each other. Nobody knows how. Nobody wants it to stop.",
    choices: [
      ch("Heart every comment", "It takes an hour. The vibes are immaculate.", { size: { fans: 2, haters: -1 } }),
      ch("Screenshot it for content", "\"My comments are a safe space\" (posts, profits).", { size: { fans: 1 } }),
    ],
  },
  {
    id: "mannequin-moved", category: "chance", mood: "comedy", title: "The Mannequin Moved", cast: "A mannequin, allegedly", expression: "Shocked", reactsTo: ["risk:location"],
    story: "You filmed a mannequin challenge in a shop window. On playback, one mannequin turns its head. It was a store employee. Probably.",
    choices: [
      ch("Post it as horror", "Spooky content does numbers. The store gets a ghost-hunting fanbase.", { size: { fans: 2 } }),
      ch("Ask the store", "The store says \"we don't have that mannequin\". You delete the video and sleep with the lights on.", {}),
    ],
  },
  {
    id: "karaoke-leak", category: "chance", mood: "comedy", title: "Karaoke Night Leak", cast: "Your so-called best friend", expression: "Upset",
    story: "Your friend posted your karaoke performance. You are in a key that doesn't exist. You are very committed.",
    choices: [
      ch("Reshare it", "Self-deprecation sells. A vocal coach offers lessons \"as charity\".", { size: { fans: 2, haters: 1 } }),
      ch("Make them delete it", "They delete it. Someone already saved it. The re-upload is titled \"what they didn't want you to see\".", { size: { haters: 2 } }),
    ],
  },
  {
    id: "sample-sale", category: "chance", mood: "opportunity", title: "Sample Sale Stampede", cast: "Two hundred people and one rack", expression: "Shocked", niche: "Fashion", reactsTo: ["trend:"],
    story: "A sample sale. One rack. You can see the piece everyone wants. So can a woman in a very large hat.",
    choices: [
      ch("Fight for the piece", "You win. Your post is a war documentary. The hat lady is in the comments.", { change: { money: -50 }, size: { fans: 2, haters: 1 } }),
      ch("Film the chaos instead", "\"Sample sale nature documentary\" is a genre now. You invented it.", { size: { fans: 2 } }),
    ],
  },
  {
    id: "tiny-podcast", category: "chance", mood: "opportunity", title: "A Podcast with Three Listeners", cast: "A podcaster with a nice microphone", expression: "Happy",
    story: "A podcast wants you as a guest. It has three listeners. The microphone is worth more than your car.",
    choices: [
      ch("Do the episode", "You are charming for an hour. Three listeners become thirty.", { size: { fans: 1 }, rolled: { bad: { outcome: "You overshare about your ex. One of the three listeners is your ex.", size: { haters: 1 } }, unique: { outcome: "One of the three listeners is a magazine editor. She wants a feature.", size: { fans: 3 }, flag: "contact:editor" } } }),
      ch("Decline", "They get someone else. The episode is fine. You check twice.", {}),
    ],
  },
  {
    id: "brand-dm-typo", category: "chance", mood: "comedy", title: "The Brand DM With a Typo", cast: "A brand intern, panicking", expression: "Smug",
    story: "A brand DMs: \"hey bestie!! we'd LOVE to pay u $5000 ✨\". Ten seconds later: \"*$50\". Then: \"pls don't screenshot\".",
    choices: [
      ch("Screenshot it", "You screenshot it. Obviously. The internet adopts the intern as a mascot.", { size: { fans: 2, haters: 1 } }),
      ch("Accept the $50", "A small gig. The intern sends you a thank-you voice note that sounds like crying.", { change: { money: 50 } }),
    ],
  },
  {
    id: "algorithm-blessing", category: "chance", mood: "opportunity", title: "The Algorithm Smiles", cast: "The algorithm (shown as a cloud)", expression: "Delighted",
    story: "For no reason anyone can explain, the algorithm decides today is your day. Your old posts are getting likes. Your mum calls to ask if you're famous.",
    choices: [
      ch("Post twice today", "You ride the wave. It's a good wave.", { size: { fans: 2 } }),
      ch("Post something risky", "With the algorithm behind you, you try your weirdest idea.", { size: { fans: 2 }, rolled: { bad: { outcome: "\"what am i watching\" x400. Too weird, even for the algorithm.", size: { fans: -1, haters: 1 } }, unique: { outcome: "The weird idea becomes a format. Everyone copies it, and credits you.", size: { fans: 3 } } } }),
    ],
  },
];

// ── Chance: trouble (24) ─────────────────────────────────────

const TROUBLE: GameEvent[] = [
  // Outrage (7)
  {
    id: "stitched-out-of-context", category: "chance", mood: "trouble", trouble: "Outrage", title: "Stitched Out of Context", cast: "An account that lives to be mad", expression: "Shocked",
    story: "Someone stitched half your caption. Out of context, \"I don't care about the rain\" sounds like you hate farmers.", reactsTo: ["tone:spicy"],
    choices: [
      ch("Post a calm clarification", "Most people get it. A few unfollow, \"just to be safe\".", { change: { heat: -4 }, size: { fans: -1 } }),
      ch("Double down", "You say you also don't care about clouds. The farmers have assembled.", { change: heat(8, "Outrage"), size: { fans: 1, haters: 2 } }),
    ],
  },
  {
    id: "fake-fur", category: "chance", mood: "trouble", trouble: "Outrage", title: "Is That Real Fur?", cast: "Eight hundred concerned commenters", expression: "Upset", niche: "Fashion",
    story: "Your faux-fur coat looks very real in this lighting. The comments have already decided you personally skinned a fox.", reactsTo: ["content:photo"],
    choices: [
      ch("Show the label", "\"100% polyester\". Some apologise. Some say \"that's what they want you to think\".", { change: { heat: -5 }, size: { fans: -1 } }),
      ch("Ignore it", "Silence is taken as a confession. The fox now has a fan account.", { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "socks-sandals", category: "chance", mood: "trouble", trouble: "Outrage", title: "The Old Post Resurfaces (The Bad One)", cast: "A five-year-old hot take", expression: "Upset",
    story: "A five-year-old post of yours resurfaces: \"socks and sandals are a hate crime\". Socks-and-sandals people are organised.",
    choices: [
      ch("Apologise to sock-wearers", "It's accepted. It's also screenshotted forever.", { change: { heat: -5 }, size: { fans: -1 } }),
      ch("Defend it", "The war begins.", { change: heat(8, "Outrage"), size: { haters: 2 }, rolled: { bad: { outcome: "A celebrity in socks and sandals quote-posts you: \"ratio\". You lose.", change: heat(12, "Outrage"), size: { fans: -2, haters: 2 } }, unique: { outcome: "You accidentally start a \"no socks, no sandals\" trend. It's yours now.", size: { fans: 3, haters: 2 } } } }),
    ],
  },
  {
    id: "barista-clip", category: "chance", mood: "trouble", trouble: "Outrage", title: "You Were Rude to a Barista (You Weren't)", cast: "A clip, very cleverly edited", expression: "Shocked",
    story: "A clip of you sighing at a barista is going around. The full clip shows you sighing at your own phone. Nobody has seen the full clip.",
    choices: [
      ch("Post the full clip", "It takes a day to catch up with the edit. A day is a long time online.", { change: { heat: -6 }, size: { fans: -1 } }),
      ch("Say nothing", "The barista posts \"they were lovely actually??\". Nobody sees that either.", { change: heat(8, "Outrage"), size: { fans: -2 } }),
    ],
  },
  {
    id: "giveaway-bot", category: "chance", mood: "trouble", trouble: "Outrage", title: "The Giveaway Winner Is a Bot", cast: "@winner_8842193 (a bot)", expression: "Upset",
    story: "Your giveaway winner is a bot. Real entrants have noticed. They've also noticed you announced it with confetti emojis.",
    choices: [
      ch("Redo the giveaway", "It costs you a second prize, and the people who lost twice are still salty.", { change: { money: -40 }, size: { fans: 1 } }),
      ch("Shrug it off", "\"The bot deserved it\" was not the right caption.", { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "big-account-shade", category: "chance", mood: "trouble", trouble: "Outrage", title: "Shade from a Big Account", cast: "@nova.void (big name)", expression: "Upset",
    story: "@nova.void posts your fit with one word: \"mid\". It has more likes than your entire account.",
    choices: [
      ch("Reply with grace", "\"mid is my favourite size\". It lands: \"ok that was actually funny\".", { change: { heat: -3 }, size: { fans: 1 } }),
      ch("Clap back", "It gets ugly. It also gets views.", { change: heat(10, "Outrage"), size: { fans: 2, haters: 2 }, rolled: { bad: { outcome: "Nova's fans find your worst posts and rank them.", change: heat(12, "Outrage"), size: { fans: -2, haters: 3 } } } }),
      ch("Stay silent", "Silence reads as \"even they know it's mid 💀\".", { size: { fans: -1 } }),
    ],
  },
  {
    id: "holiday-mixup", category: "chance", mood: "trouble", trouble: "Outrage", title: "Wrong Holiday, Wrong Day", cast: "A calendar app you don't trust any more", expression: "Shocked",
    story: "You posted a heartfelt holiday greeting. It's the wrong holiday. It's also the wrong month.",
    choices: [
      ch("Apologise with a joke", "Most people laugh. Some people send you a calendar.", { size: { fans: -1 } }),
      ch("Call it a bit", "Nobody believes you, and now there are think-pieces.", { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },

  // Legal (6)
  {
    id: "music-claim", category: "chance", mood: "trouble", trouble: "Legal", title: "Copyright Claim", cast: "A record label's robot", expression: "Upset", reactsTo: ["risk:copyrightMusic"],
    story: "Your video's trending sound was, legally speaking, someone else's sound. A robot has noticed.",
    choices: [
      ch("Mute the video", "The video survives, silently. So do the comments asking \"why is it muted\".", { size: { fans: -1 } }),
      ch("Dispute the claim", "You fill in a form. The form is long.", { change: heat(6, "Legal"), rolled: { bad: { outcome: "You lose. The video is removed and you get a strike.", change: { heat: 12, trouble: "Legal", money: -50 }, size: { fans: -2 } }, unique: { outcome: "The label calls: they want to use YOUR video in their campaign. Appeal open in Special.", opensSpecial: "copyright-appeal", size: { fans: 2 } } } }),
    ],
  },
  {
    id: "landmark-fine", category: "chance", mood: "trouble", trouble: "Legal", title: "A Very Polite Fine", cast: "A security guard named Gerald", expression: "Upset", reactsTo: ["risk:landmark"],
    story: "Gerald says filming here needs a permit. Gerald is polite. Gerald has a printer for fines.",
    choices: [
      ch("Pay the fine", "Gerald thanks you. Gerald is the only one who thanks you today.", { change: { money: -60 } }),
      ch("Argue with Gerald", "Do not argue with Gerald.", { change: heat(10, "Legal"), size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: "Gerald's bodycam footage is now public. It's not your best angle.", change: heat(14, "Legal"), size: { fans: -2, haters: 2 } } } }),
      ch("Come back at night", "You nod, you leave, you learn when Gerald has his tea. Sneaking in is open in Action → Special.", { opensSpecial: "sneak-landmark" }),
    ],
  },
  {
    id: "knockoff-dm", category: "chance", mood: "trouble", trouble: "Legal", title: "Is That a Knockoff?", cast: "A luxury brand's legal team", expression: "Shocked", niche: "Fashion",
    story: "A luxury brand's lawyers DM you about a bag in your post. The logo is missing a letter. You did not notice the missing letter.",
    choices: [
      ch("Take the post down", "Clean, quiet, slightly humiliating.", { size: { fans: -1 } }),
      ch("Call it parody", "Bold. The lawyers love a challenge.", { change: heat(10, "Legal"), size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "forgot-ad", category: "chance", mood: "trouble", trouble: "Legal", title: "You Forgot the #ad", cast: "A very online consumer watchdog", expression: "Upset", reactsTo: ["content:gifted", "content:brand-deal"],
    story: "Your sponsored post has no #ad. A watchdog account with a magnifying glass avatar is \"just asking questions\".",
    choices: [
      ch("Add it and apologise", "Fixed. Some fans feel \"lied to\" about a soda.", { size: { fans: -1 } }),
      ch("Leave it", "The watchdog files a report. Watchdogs love reports.", { change: heat(8, "Legal"), size: { haters: 1 } }),
    ],
  },
  {
    id: "street-permit", category: "chance", mood: "trouble", trouble: "Legal", title: "Do You Have a Permit?", cast: "A council officer with a clipboard", expression: "Shocked", reactsTo: ["risk:location"],
    story: "A council officer asks for your filming permit. You show them your phone, which is not a permit.",
    choices: [
      ch("Buy a permit", "Legal, boring, expensive.", { change: { money: -30 } }),
      ch("Film anyway", "The video is great. The letter that arrives next week is less great.", { followUp: "permit-letter", followUpDays: 7, change: heat(8, "Legal"), size: { fans: 2 } }),
    ],
  },
  {
    id: "fine-print", category: "chance", mood: "trouble", trouble: "Legal", title: "The Fine Print", cast: "A brand you've never heard of", expression: "Smug",
    story: "A brand offers good money. Page 14 of the contract says they own your face \"throughout the universe, in perpetuity\".",
    choices: [
      ch("Decline", "You keep your face. Universe-wide.", {}),
      ch("Sign it", "The money is real. Your face is now on a toothpaste in a country you can't find on a map.", { change: { money: 120, heat: 12, trouble: "Legal" }, flag: "contract:face", rolled: { bad: { outcome: "The toothpaste is recalled. Your face is on the recall notice.", change: { money: 120, heat: 16, trouble: "Legal" }, size: { fans: -2, haters: 2 } } } }),
    ],
  },

  // Obsession (5, plus "A fan keeps showing up")
  {
    id: "knows-shoe-size", category: "chance", mood: "trouble", trouble: "Obsession", title: "A Superfan Knows Your Shoe Size", cast: "@number1fan_forever", expression: "Shocked",
    story: "A superfan DMs to say your shoes look too small, and they'd know, because they know your shoe size. You never told anyone your shoe size.",
    choices: [
      ch("Set a boundary", "You post a kind, firm message about privacy. A few superfans leave, offended.", { change: { heat: -5 }, size: { fans: -1 } }),
      ch("Thank them", "You thank them. They send shoes. Correctly sized shoes. This is worse.", { change: heat(8, "Obsession"), size: { fans: 1 } }),
    ],
  },
  {
    id: "doppelganger", category: "chance", mood: "trouble", trouble: "Obsession", title: "Your Doppelgänger", cast: "A fan who dresses exactly like you", expression: "Shocked", niche: "Fashion",
    story: "A fan dresses exactly like you, every day, and posts it an hour before you do. Comments are asking who copied who.",
    choices: [
      ch("Do a twin post", "It's funny and a bit unsettling. The algorithm loves unsettling.", { change: heat(6, "Obsession"), size: { fans: 2 } }),
      ch("Ask them to stop", "They post a crying video. In your outfit.", { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "concerning-fan-art", category: "chance", mood: "trouble", trouble: "Obsession", title: "Concerning Fan Art", cast: "A talented, intense artist", expression: "Upset",
    story: "A fan drew you as a Victorian duchess. It's beautiful. The background is your actual street.",
    choices: [
      ch("Ask for a blur", "They do, apologising. You still check your windows.", { change: { heat: -4 } }),
      ch("Repost it", "It's gorgeous and gets huge. So does interest in your street.", { change: heat(10, "Obsession"), size: { fans: 2 } }),
    ],
  },
  {
    id: "cafe-sleuths", category: "chance", mood: "trouble", trouble: "Obsession", title: "Sleuths Found Your Café", cast: "A group chat with a map", expression: "Shocked", reactsTo: ["risk:location"],
    story: "Fans worked out your favourite café from a reflection in a spoon. There's a queue. They're all ordering \"whatever they get\".",
    choices: [
      ch("Change cafés", "Your new café makes worse coffee. A few fans feel abandoned.", { size: { fans: -1 } }),
      ch("Keep going", "Your coffee is never alone again.", { change: heat(8, "Obsession"), size: { fans: 1 }, rolled: { bad: { outcome: "Someone follows you home \"to say hi\". You move your filming spot, and lose a week.", change: heat(14, "Obsession"), size: { fans: -1 } } } }),
    ],
  },
  {
    id: "forty-two-parcels", category: "chance", mood: "trouble", trouble: "Obsession", title: "Forty-Two Parcels", cast: "Your postman, sweating", expression: "Shocked",
    story: "Forty-two parcels arrive. Some at your PO box. Some at your door. You never gave anyone your door.",
    choices: [
      ch("Donate them", "Wholesome, safe, and the fans who sent perfume are hurt.", { change: { heat: -3 }, size: { fans: 1 } }),
      ch("Unbox on camera", "Huge views. Next week: eighty-four parcels.", { change: heat(8, "Obsession"), size: { fans: 2 } }),
    ],
  },

  // Burnout (6)
  {
    id: "posting-streak", category: "chance", mood: "trouble", trouble: "Burnout", title: "The 30-Day Streak", cast: "Your streak counter, glowing", expression: "Upset",
    story: "Day 30 of posting every day. It's 2am. The streak counter is pulsing like a heart monitor.",
    choices: [
      ch("Break the streak", "You sleep. You wake up to \"are you okay??\" comments and a slight dip.", { change: { heat: -6 }, size: { fans: -1 } }),
      ch("Post anyway", "A blurry 2am selfie. It does fine. You do not.", { change: heat(8, "Burnout"), size: { fans: 1 } }),
    ],
  },
  {
    id: "caption-fog", category: "chance", mood: "trouble", trouble: "Burnout", title: "Caption Brain Fog", cast: "Your keyboard", expression: "Shocked",
    story: "You captioned your latest post \"asdfgh\". You don't remember doing it. It has 900 likes.",
    choices: [
      ch("Delete it", "Gone. A small mystery the internet will forget.", {}),
      ch("Call it art", "\"asdfgh\" is a mood. Or a cry for help.", { change: heat(4, "Burnout"), rolled: { bad: { outcome: "People decide it's a cry for help. Concerned comments, then unfollows from people who \"can't watch this\".", change: heat(6, "Burnout"), size: { fans: -1, haters: 1 } } }, size: { fans: 2 } }),
    ],
  },
  {
    id: "asleep-on-camera", category: "chance", mood: "trouble", trouble: "Burnout", title: "Asleep on Camera", cast: "A ring light, still on", expression: "Upset", reactsTo: ["content:livestream", "content:short-video"],
    story: "You fell asleep mid-video. The camera kept rolling. Forty minutes of you snoring, captioned automatically.",
    choices: [
      ch("Laugh it off", "\"the snoring at 12:04 is so real\". Relatable content.", { size: { fans: 1 } }),
      ch("Say it was planned", "\"ASMR experiment\". Nobody buys it.", { change: heat(4, "Burnout"), size: { haters: 1 } }),
    ],
  },
  {
    id: "overbooked", category: "chance", mood: "trouble", trouble: "Burnout", title: "Three Shoots, One Afternoon", cast: "Your calendar, red", expression: "Upset",
    story: "You double-booked. Then triple-booked. Three brands, one afternoon, one of you.",
    choices: [
      ch("Do all three", "The money is good. Your soul leaves your body at 4:15pm.", { change: { money: 60, heat: 10, trouble: "Burnout" } }),
      ch("Cancel two", "Two brands are disappointed. One tells everyone.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "3am-comments", category: "chance", mood: "trouble", trouble: "Burnout", title: "Reading Every Comment at 3am", cast: "The comment section, lit only by your phone", expression: "Upset",
    story: "It's 3am and you're reading the hate comments. All of them. One says your laugh sounds like a door.",
    choices: [
      ch("Put the phone down", "Hard, but right. You wake up to the same comments, smaller.", { change: { heat: -4 } }),
      ch("Reply to every hater", "You win some arguments and lose your mind.", { change: heat(8, "Burnout"), size: { haters: 2 } }),
    ],
  },
  {
    id: "friend-intervention", category: "chance", mood: "trouble", trouble: "Burnout", title: "Your Friends Stage an Intervention", cast: "Three friends and a PowerPoint", expression: "Upset",
    story: "Your friends made a PowerPoint called \"you are a phone now\". Slide 6 is a graph.",
    choices: [
      ch("Take a day off", "A whole day without posting. A few fans assume you quit.", { change: { heat: -10 }, size: { fans: -1 } }),
      ch("Promise to rest later", "They don't believe you. Neither does your Heat meter.", { change: heat(6, "Burnout"), size: { fans: 1 } }),
    ],
  },
];

// ── Event stories: 3 beats each, one after another (approved Dec 14) ──

const STORIES: GameEvent[] = [
  // The Cursed Thrift Jacket
  {
    id: "jacket-1", category: "chance", mood: "opportunity", title: "The Jacket That Chose You", cast: "A vintage jacket (story 1 of 3)", expression: "Delighted", niche: "Fashion", repeat: "once", reactsTo: ["risk:location", "trend:"],
    story: "A perfect vintage jacket at the thrift shop. In the pocket, a note: \"do not post this jacket\". The note is in very old handwriting.",
    choices: [
      ch("Buy it, post it", "It looks incredible. Your phone autocorrects \"jacket\" to \"RETURN IT\". Weird.", { change: { money: -20 }, size: { fans: 2 }, followUp: "jacket-2", followUpDays: 2, flag: "story:jacket" }),
      ch("Leave it be", "You walk away. The jacket watches you go.", {}),
    ],
  },
  {
    id: "jacket-2", category: "stat", title: "The Jacket Is Trending (Weirdly)", cast: "The jacket, again (story 2 of 3)", expression: "Shocked",
    story: "Every photo with the jacket goes popular. Also, your ring light keeps switching off whenever you take it off. Also, your cat hisses at it.",
    choices: [
      ch("Keep wearing it", "The numbers are too good. You sleep in it, just in case.", { size: { fans: 2, haters: 1 }, followUp: "jacket-3", followUpDays: 2 }),
      ch("Return the jacket", "The shop says they never sold you a jacket. You don't ask more questions.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "jacket-3", category: "stat", trouble: "Obsession", title: "The Jacket's Original Owner", cast: "A 90-year-old former model (story 3 of 3)", expression: "Delighted",
    story: "A 90-year-old former runway model DMs you: \"That's my jacket. I'm not cross. I'd like one last photoshoot in it.\"",
    choices: [
      ch("Shoot together", "The photos are the best thing you've ever posted. She has better angles than you. The internet adopts her.", { size: { fans: 3 }, flag: "story:jacket-done", feedPost: "Shot with the jacket's first owner. She taught me everything in 40 minutes 🖤" }),
      ch("Keep the jacket", "You keep it. Her grandkids find your account. The jacket's luck runs out that afternoon.", { change: heat(8, "Outrage"), size: { fans: 1, haters: 3 } }),
    ],
  },
  // Grandma Joins Flaunt
  {
    id: "grandma-1", category: "chance", mood: "comedy", title: "Grandma Made an Account", cast: "Your grandma (story 1 of 3)", expression: "Shocked", repeat: "once", minTier: "Micro",
    story: "Your grandma joined Flaunt. Her first comment, on your best post: \"WHO IS THIS. CALL YOUR GRANDMOTHER\". It has 3,000 likes.",
    choices: [
      ch("Welcome her publicly", "\"Everyone, meet Grandma.\" Replies: \"she's the main character now sorry\".", { size: { fans: 1 }, followUp: "grandma-2", followUpDays: 2, flag: "story:grandma" }),
      ch("Pretend she's a stranger", "She posts your baby photos to \"prove it\".", { size: { haters: 1 } }),
    ],
  },
  {
    id: "grandma-2", category: "stat", title: "Grandma Is Going Viral", cast: "Grandma, knitting at 2x speed (story 2 of 3)", expression: "Shocked",
    story: "Grandma's knitting video got more likes in an hour than you've had all month. She doesn't know what a like is.",
    choices: [
      ch("Collab with Grandma", "\"the duo we didn't know we needed 😭\". The numbers agree.", { size: { fans: 2 }, followUp: "grandma-3", followUpDays: 2 }),
      ch("Compete with Grandma", "You post a knitting video too. You do not know how to knit.", { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: "Your knitting video is compared to Grandma's in a side-by-side. You lose. Badly. Publicly.", size: { fans: -2, haters: 1 } } } }),
    ],
  },
  {
    id: "grandma-3", category: "stat", title: "Grandma Gets a Brand Deal", cast: "Grandma and a yarn company (story 3 of 3)", expression: "Delighted",
    story: "A yarn brand offers Grandma more money than you've ever made. She asks if you'll be her manager. She asks it on a public livestream.",
    choices: [
      ch("Be her manager", "You negotiate like a shark. Grandma buys a jet ski.", { change: { money: 80 }, size: { fans: 2 }, flag: "story:grandma-done", feedPost: "My grandma has a brand deal before me and honestly? deserved 🧶" }),
      ch("Be jealous publicly", "You post a subtweet about \"nepotism\". About your grandma. The internet does not forgive this.", { change: heat(8, "Outrage"), size: { fans: -2, haters: 3 } }),
    ],
  },
];

// ── Stat-triggered (SD 9.7) ──────────────────────────────────

const STAT: GameEvent[] = [
  {
    id: "first-hater-wave", category: "stat", title: "Your First Hater Wave", cast: "One hundred angry strangers", expression: "Shocked",
    story: "You've got 100 haters. They comment, argue and share. Somebody once said haters are fuel. Somebody was probably very tired.",
    choices: [
      ch("Thank them for engaging", "They hate that you're grateful. Engagement goes up anyway.", { size: { fans: 1, haters: 1 } }),
      ch("Block them all", "Peaceful. Quiet. Fewer comments. A little less reach.", { change: { heat: -3 }, size: { haters: -2 } }),
    ],
  },
  {
    id: "outnumbered", category: "stat", title: "Outnumbered", cast: "Your follower count, split", expression: "Upset",
    story: "Your haters now outnumber your fans. You check twice. You check a third time. It doesn't change.",
    choices: [
      ch("Lean into it", "If they're watching anyway, give them a show.", { change: heat(6, "Outrage"), size: { haters: 2 }, flag: "arc:villain" }),
      ch("Start a redemption arc", "A sincere post about doing better. Some people believe you.", { change: { heat: -5 }, size: { fans: 1 }, flag: "arc:redemption", rolled: { bad: { outcome: "\"notes-app apology speedrun\" trends. Even your fans are cringing.", size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "getting-noticed", category: "stat", title: "Getting Noticed", cast: "Strangers, whispering", expression: "Smug",
    story: "Heat just passed 25. People who don't follow you are talking about you. It's thrilling. It's also how it starts.",
    choices: [
      ch("Keep a low profile", "You post something gentle. Things calm down.", { change: { heat: -4 } }),
      ch("Enjoy the attention", "You post more of whatever got them talking.", { change: heat(3, "Outrage"), size: { fans: 1 } }),
    ],
  },
  {
    id: "internet-circling", category: "stat", title: "The Internet Is Circling", cast: "A swarm of quote-posts", expression: "Shocked",
    story: "Heat just passed 75. Accounts you've never heard of are making videos about you. One has a red-string conspiracy board.",
    choices: [
      ch("Go quiet", "Silence. Heat drops. A few fans drift off to watch someone else's drama.", { change: { heat: -10 }, size: { fans: -1 } }),
      ch("Feed the drama", "The swarm loves you. Then it hates you. Then it loves you.", { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 } }),
    ],
  },
  {
    id: "fall-from-grace", category: "stat", title: "Fall From Grace", cast: "The internet's verdict", expression: "Upset",
    story: "The internet has quietly decided who you are now, and it's a notch darker than before. Some doors close. Others creak open.",
    choices: [
      ch("Own the new you", "You update your bio. It's a little edgier. It suits you, apparently.", { size: { haters: 1 } }),
      ch("Post a heartfelt video", "You talk about growth. Some people listen.", { change: { heat: -5 }, size: { fans: 1 }, rolled: { bad: { outcome: "It reads as fake. \"The crying is unconvincing\" is the top comment.", size: { haters: 2 } } } }),
    ],
  },
  {
    id: "redemption", category: "stat", title: "Redemption", cast: "A softer comment section", expression: "Delighted",
    story: "The internet has decided you're a better person than before. Nobody announced it. The comments just got nicer.",
    choices: [
      ch("Celebrate quietly", "You don't make a big deal of it, which is exactly why it sticks.", { size: { fans: 1 } }),
      ch("Make a growth post", "\"My journey\" content, with soft piano.", { size: { fans: 2 }, rolled: { bad: { outcome: "\"Performative\" trends under your name for an afternoon.", size: { haters: 1 } } } }),
    ],
  },
  {
    id: "rich-and-tempted", category: "stat", trouble: "Legal", title: "A Shady Investment", cast: "Yin, with a slideshow", expression: "Smug",
    story: "Yin has an investment: a digital sock. \"Limited edition. Only 40,000 made.\" He has a slideshow. The slideshow has fire emojis.",
    choices: [
      ch("Invest in the sock", "The sock's value goes up 300%.", { change: { money: 300 }, rolled: { bad: { outcome: "The sock's value goes to zero. The sock's creator goes to Bali. Regulators go to you.", change: { money: -100, heat: 12, trouble: "Legal" } }, unique: { outcome: "The sock becomes a meme. You are \"the sock person\". People love the sock person.", change: { money: -100 }, size: { fans: 3 } } } }),
      ch("Decline politely", "Yin shrugs. \"Your loss.\" It isn't.", {}),
    ],
  },
  {
    id: "wholesome-call", category: "stat", title: "The Wholesome Call", cast: "A local animal shelter", expression: "Happy",
    story: "A shelter asks if you'll host a charity stream. The puppies are already wearing tiny bow ties.",
    choices: [
      ch("Host the stream", "Puppies, donations, tears. \"the one in the tiny bow tie 😭🙏\".", { change: { money: -30, heat: -5 }, size: { fans: 3 } }),
      ch("Say you're too busy", "They find someone else. That someone else is now beloved.", {}),
    ],
  },
  {
    id: "hide-haters", category: "stat", title: "Hide From the Haters", cast: "A mob, mostly online, partly outside", expression: "Shocked",
    story: "You're Infamous and Heat is past 75. There are people outside your building filming your window. One brought a drone.",
    choices: [
      ch("Duck and cover", "A way out is open in Action → Special.", { opensSpecial: "hide-from-haters" }),
      ch("Face them", "You wave from the window. The drone footage is incredible. The comments are not.", { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },
];

// ── Meltdowns (SD 3.9): forced, one choice, the variant's loss ──

const meltdown = (id: string, trouble: TroubleType, title: string, story: string, share: { followers?: number; haters?: number; money?: number }, loss: string): GameEvent => ({
  id, category: "stat", trouble, title, cast: "The whole internet", expression: "Shocked", sticky: true, story,
  choices: [ch("Ride it out", `The storm passes, and Heat drops by 40. ${loss}`, { change: { heat: -40 }, share })],
});

const MELTDOWNS: GameEvent[] = [
  meltdown("meltdown-ratio", "Outrage", "Ratio'd to the Moon", "Heat hit 100. The drama trends so hard you are launched into space, streaming to three viewers.", { haters: 0.2 }, "Haters rise about 20%."),
  meltdown("meltdown-cancelled", "Outrage", "Cancelled Week", "Heat hit 100. Every post you make is met by a wall of \"who asked\". Even your mum's comment says \"who asked\".", { followers: -0.12 }, "Followers fall about 12%."),
  meltdown("meltdown-pixel-jail", "Legal", "Pixel Jail", "Heat hit 100. You spend a night in a tiny pixel cell. Your only viewer is a pigeon. The pigeon unfollows.", { money: -0.25 }, "Money falls about 25%."),
  meltdown("meltdown-frozen", "Legal", "Account Frozen", "Heat hit 100. The platform locks your channel \"pending review\". The review is a man named Dave. Dave is on holiday.", { followers: -0.1 }, "Followers fall about 10%."),
  meltdown("meltdown-superfans", "Obsession", "The Superfan Squad", "Heat hit 100. Your superfans copy you so well that one of them takes over your channel for a weekend. It does better.", { followers: -0.15 }, "Followers fall about 15%."),
  meltdown("meltdown-clone", "Obsession", "The Clone Account", "Heat hit 100. A fan account out-posts you, out-dresses you and steals your fans. It even has your pigeon.", { followers: -0.1 }, "Followers fall about 10%."),
  meltdown("meltdown-nap", "Burnout", "The Nap of the Century", "Heat hit 100. You fall asleep mid-stream for eleven hours. Your cat becomes famous. You do not.", { followers: -0.12 }, "Followers fall about 12%."),
  meltdown("meltdown-breakdown", "Burnout", "The Breakdown Stream", "Heat hit 100. You rant at chat for six hours about a sandwich. It's iconic. It's also deeply concerning.", { haters: 0.15 }, "Haters rise about 15%."),
];

// ── Scheduled (SD 9.6, year 1) ───────────────────────────────

const SCHEDULED_EVENTS: GameEvent[] = [
  {
    id: "new-year", category: "scheduled", title: "New Year on Flaunt", cast: "Everyone's resolutions", expression: "Happy",
    story: "A new year. Everyone's posting resolutions. Half of them say \"post more\". You know how that goes.",
    choices: [
      ch("Post your resolution", "\"This year: fewer arguments in the comments.\" (Day 2: argument.)", { size: { fans: 1 } }),
      ch("Post a year-in-review", "A highlight reel. Your fans get nostalgic, your haters get material.", { size: { fans: 2, haters: 1 } }),
    ],
  },
  {
    id: "spring-fashion-week", category: "scheduled", title: "Spring Fashion Week", cast: "Fashion people, wearing sunglasses indoors", expression: "Delighted", niche: "Fashion",
    story: "It's Spring Fashion Week. Every fashion creator is outside a venue they weren't invited into, pretending they were.",
    choices: [
      ch("Do street style outside", "You get photographed by six accounts. One calls you \"the moment\".", { size: { fans: 2 } }),
      ch("Walk a show", "A frazzled producer needs a body by four o'clock. Walk the runway is open in Action → Special.", { opensSpecial: "runway-walk" }),
      ch("Sneak into a show", "You get in. You also get escorted out, on camera.", { change: heat(10, "Legal"), size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: "Security posts the footage as a warning. You're the warning.", change: heat(14, "Legal"), size: { fans: -1, haters: 2 } } } }),
      ch("Roast every outfit", "Fashion people are thin-skinned and very online.", { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "halloween", category: "scheduled", title: "Halloween", cast: "The whole feed, in costume", expression: "Smug",
    story: "Halloween. The feed is wall-to-wall costumes. Some are clever. Some are a sheet with holes. You have a decision to make.",
    choices: [
      ch("Charity costume parade", "A children's hospital parade in costume. \"crying at a halloween post??\"", { change: { heat: -3 }, size: { fans: 2 }, requires: ["Beloved", "Relatable"] }),
      ch("A clever costume", "You go as \"the algorithm\". It's a cloud with a ring light. People get it.", { size: { fans: 1 } }),
      ch("Wear the offensive costume", "It will definitely offend someone. It does. Several someones.", { change: heat(10, "Outrage"), size: { fans: 2, haters: 3 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "mega-sale", category: "scheduled", title: "Mega Sale Day", cast: "Every shop, screaming", expression: "Shocked",
    story: "Mega Sale Day. Every brand is shouting percentages. Your inbox has 64 discount codes and one from your bank asking if you're okay.",
    choices: [
      ch("Post a haul", "Haul content does numbers on sale day. Your wallet does not.", { change: { money: -40 }, size: { fans: 2 } }),
      ch("Post an anti-haul", "\"Things I'm NOT buying\". Smug. Popular. A little annoying.", { size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "gift-season", category: "scheduled", title: "Gift Season", cast: "Sponsors with ribbons", expression: "Delighted",
    story: "Gift season. Brands are sending boxes with ribbons. Your fans are sending you cards. One fan sent a portrait of you made of rice.",
    choices: [
      ch("Thank everyone on camera", "Gratitude content, sincere and slightly teary.", { size: { fans: 2 } }),
      ch("Regift on camera", "Funny if done right. You do it right-ish.", { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: "You regift the rice portrait. The rice-portrait artist is watching.", size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "new-years-eve", category: "scheduled", title: "New Year's Eve", cast: "A countdown and too much glitter", expression: "Happy",
    story: "The last day of the year. Everyone's counting down. You can count down live, or count down in bed.",
    choices: [
      ch("Countdown stream", "Your fans ring in the new year with you. So does one guy who only types \"first\".", { change: heat(3, "Burnout"), size: { fans: 2 } }),
      ch("Log off early", "You miss the countdown. You wake up rested, which feels illegal.", { change: { heat: -6 } }),
    ],
  },
];


// ── Big money, big risk (Milestone 5, decided Dec 14: event money depends on the event) ──
const BIG_MONEY: GameEvent[] = [
  {
    id: "the-family-offer", category: "chance", mood: "trouble", trouble: "Legal", title: "An Offer From the Family", cast: "Two men in very nice suits", expression: "Shocked", minTier: "Rising", repeat: "once",
    story: "Two men in very nice suits sit at your table. \"Our family admires your work. Here is $10,000. Someday, we may ask a small favour.\"",
    choices: [
      ch("Take the money", "$10,000 in an envelope that smells of cigars. Somewhere, a favour is written down.", { change: { money: 10_000, heat: 12, trouble: "Legal" }, flag: "owes:family", followUp: "family-favour", followUpDays: 14 }),
      ch("Decline politely", "They smile. They leave a business card. It's just a phone number and a drawing of a fish.", {}),
    ],
  },
  {
    id: "family-favour", category: "stat", trouble: "Legal", title: "The Family Calls In the Favour", cast: "The same two suits, less friendly", expression: "Upset",
    story: "\"The favour,\" they say. \"Promote our cousin's restaurant. Every day. Or return the gift, with interest.\"",
    choices: [
      ch("Promote the restaurant", "The food is fine. The restaurant has no customers and a lot of cash. People ask questions.", { change: { heat: 20, trouble: "Legal" }, size: { haters: 2 } }),
      ch("Repay with interest", "$15,000. Debts to families are never cheap.", { change: { money: -15_000 } }),
    ],
  },
  {
    id: "mystery-brand", category: "chance", mood: "opportunity", title: "A Brand With No Website", cast: "A brand rep who won't say the brand's name", expression: "Smug", minTier: "Rising", repeat: "season",
    story: "A brand with no website, no products and a lot of money wants a \"long-term partnership\". The contract is one line long.",
    choices: [
      ch("Sign the one line", "The money arrives. How much depends on what the brand turns out to be.", { moneyRange: [100, 50_000], change: { heat: 8, trouble: "Legal" } }),
      ch("Ask what they sell", "They hang up. You'll never know.", {}),
    ],
  },
  {
    id: "double-or-nothing", category: "chance", mood: "trouble", trouble: "Legal", title: "The Double-or-Nothing Sponsor", cast: "A sponsor who flips a coin for every decision", expression: "Shocked", minTier: "Influencer", repeat: "season",
    story: "A sponsor offers a deal decided by a live coin flip on your stream. Win, and they pay. Lose, and you pay them. They have a very shiny coin.",
    choices: [
      ch("Flip the coin", "The coin spins. Chat holds its breath.", { moneyRange: [-10_000, 10_000], change: { heat: 6, trouble: "Legal" }, size: { fans: 1 } }),
      ch("Walk away", "Chat calls you a coward. Your bank account calls you wise.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "coin-launch", category: "chance", mood: "trouble", trouble: "Legal", title: "Launch Your Own Coin", cast: "Yin, with a laptop covered in stickers", expression: "Smug", minTier: "Rising", bands: ["Controversial", "Infamous"], repeat: "season",
    story: "Yin wants to launch a coin with your face on it. \"Can't lose,\" he says. Yang, behind him, is shaking his head very slowly.",
    choices: [
      ch("Launch the coin", "The coin trades. Wildly.", { moneyRange: [-5_000, 20_000], change: { heat: 12, trouble: "Legal" }, size: { haters: 2 } }),
      ch("Listen to Yang", "Yang nods. Yin sulks. Your face stays off the coin.", {}),
    ],
  },
];

export const EVENT_LIBRARY: GameEvent[] = [...BIG_MONEY, ...OPPORTUNITY, ...TROUBLE, ...STORIES, ...STAT, ...MELTDOWNS, ...SCHEDULED_EVENTS];

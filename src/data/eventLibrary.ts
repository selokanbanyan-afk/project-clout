// ─────────────────────────────────────────────────────────────
// EVENT LIBRARY (Milestone 4, approved Dec 14: 72+ new cards,
// two 3-beat event stories). Every line follows docs/WRITING_GUIDE.md:
// clear first, about the player, and the words match the effects.
//
//   Chance     49 cards: 25 opportunity / comedy, 24 trouble
//              (Outrage 7, Legal 6, Obsession 5, Burnout 6)
//   Stat       9 cards (SD 9.7, plus "Getting noticed" at Heat 25)
//   Meltdown   7 cards (SD 3.9; the 8th is meltdown-ratio)
//   Scheduled  6 cards (SD 9.6, year 1 for everyone and Fashion)
//   Stories    2 × 3 beats: The Vintage Jacket, Grandma Joins Flaunt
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
    id: "thrift-goldmine", category: "chance", mood: "opportunity", title: "A designer jacket for $4", cast: "A cashier at a thrift shop", expression: "Delighted",
    story: "You find a designer jacket in a thrift shop, priced at $4 by mistake. The cashier is happy to sell it to you. You could post about it or resell it.", reactsTo: ["risk:location", "trend:"],
    choices: [
      ch("Post the find", "Everyone wants to know which shop it was. \"four dollars?? i'm so jealous 😭\" New people follow you for more finds.", { size: { fans: 2 } }),
      ch("Resell it quietly", "You make $60. Someone spots your listing and says you should have shared the shop, and some people agree.", { change: { money: 60 }, size: { haters: 1 } }),
    ],
  },
  {
    id: "pigeon-supermodel", category: "chance", mood: "comedy", title: "A pigeon in your photo", cast: "A pigeon", expression: "Shocked",
    story: "A pigeon walks right in front of you while you're taking photos. It's in the best photo of the day, and it looks great. Do you use that one?", reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch("Post the pigeon photo", "People love it. \"the pigeon knew exactly what it was doing\" A lot of them follow you.", { size: { fans: 2 }, rolled: { bad: { outcome: "People only talk about the pigeon and hardly mention you. Some fans say your posts used to be better, and they leave.", size: { fans: -1 } }, unique: { outcome: "The pigeon photo gets shared everywhere and lots of people follow you. They want to see it again, and it may well come back.", size: { fans: 3 }, flag: "mascot:pigeon" } } }),
      ch("Crop it out", "You post a clean photo of yourself. It does fine and a few people follow you.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "accidental-flashmob", category: "chance", mood: "comedy", title: "Strangers join your dance", cast: "Forty strangers with a speaker", expression: "Shocked",
    story: "You were filming a short dance in the street. Someone turned on a speaker, and now forty people are dancing with you. The road is blocked and a bus can't get through.", reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch("Lead the dance", "The video is so much fun that lots of people follow you. The bus driver complains about the blocked road.", { change: heat(4, "Legal"), size: { fans: 2 }, rolled: { bad: { outcome: "Someone falls into a fruit stall and breaks it. People blame you for the mess, and the stall owner complains to the council.", change: heat(8, "Legal"), size: { fans: -1, haters: 1 } } } }),
      ch("Slip away", "You stop filming and leave. The others carry on for a while and the bus gets through.", {}),
    ],
  },
  {
    id: "tiny-duet", category: "chance", mood: "opportunity", title: "A small creator duets you", cast: "A duet from a new creator", expression: "Happy",
    story: "Someone with only 12 followers made a duet with your post and said you're the reason they started. Your followers have seen it. Do you answer?", reactsTo: ["content:short-video", "content:photo"],
    choices: [
      ch("Duet them back", "They're so happy, and their account starts to grow. People like that you helped a beginner, and they follow you too.", { size: { fans: 2 } }),
      ch("Scroll past", "Someone points out that you saw it and didn't answer. A few fans are disappointed and leave, and some people call you rude.", { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "wrong-package", category: "chance", mood: "comedy", title: "{rival}'s parcel came to you", cast: "A courier with the wrong parcel", expression: "Smug",
    story: "A courier brings you a parcel meant for {rival}, the creator who posted your yacht clip. A brand has sent {rival.him} a free outfit, and it's your size.", niche: "Fashion",
    choices: [
      ch("Wear it first", "You post it before {rival.she} can. Lots of people follow you for the drama, but others say you stole it, and {rival} is angry.", { change: heat(6, "Outrage"), size: { fans: 2, haters: 1 } }),
      ch("Send it to {rival}", "{rival} doesn't thank you, but the courier tells people what you did. A few of them follow you.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "called-it", category: "chance", mood: "opportunity", title: "You were early to a trend", cast: "People looking through your old posts", expression: "Smug",
    story: "A trend you posted about last week is suddenly everywhere. People have found your old post and noticed that you did it early.", reactsTo: ["trend:"],
    choices: [
      ch("Say \"I told you\"", "You share the old post again. New people follow to see what you'll do next. Others think you're showing off.", { size: { fans: 2, haters: 1 } }),
      ch("Stay humble", "You say you got lucky. People like that, and a few of them follow you.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "ironic-ugly", category: "chance", mood: "comedy", title: "They think it's a joke", cast: "The comments on your outfit", expression: "Shocked",
    story: "You posted an outfit you were really proud of. It's getting shared a lot, but only because everyone thinks you dressed badly as a joke.", niche: "Fashion", reactsTo: ["content:photo"],
    choices: [
      ch("Go along with it", "You let people think it was a joke. Many of them follow you because you're funny. Some still leave mean comments about the outfit.", { size: { fans: 2, haters: 1 } }),
      ch("Say you meant it", "It gets awkward. Some fans leave, and others make fun of you for being serious.", { size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "mirror-crack", category: "chance", mood: "comedy", title: "Your mirror cracked", cast: "A cracked mirror", expression: "Shocked",
    story: "You knocked your mirror while taking a selfie and it cracked. The photo came out really well, with the crack running across it. Do you post it?", reactsTo: ["content:photo"],
    choices: [
      ch("Post the cracked selfie", "People think it looks like an album cover. They share it, and new people follow you.", { size: { fans: 2 }, rolled: { bad: { outcome: "People say you broke the mirror for attention. Some fans find it silly and leave.", size: { fans: -1 } } } }),
      ch("Buy a new mirror", "You spend $30 on a new mirror and take a normal selfie another day.", { change: { money: -30 } }),
    ],
  },
  {
    id: "fashion-student", category: "chance", mood: "opportunity", title: "A student needs a model", cast: "A tired design student", expression: "Happy",
    story: "A design student needs someone to model an outfit in a college show tomorrow. The model they had is ill. There's no pay, and you'd cover your own travel.", niche: "Fashion",
    choices: [
      ch("Model for them", "You spend $20 on travel. The outfit is strange but striking, and people who see the photos follow you.", { change: { money: -20 }, size: { fans: 2 }, rolled: { bad: { outcome: "The outfit comes apart while you're walking. A clip of it gets around and people make fun of you.", size: { haters: 2 } }, unique: { outcome: "The student wins first prize and thanks you in every interview. Lots of people follow you, and the student wants to work with you again.", size: { fans: 3 }, flag: "friend:designer" } } }),
      ch("Politely decline", "You wish them luck. They find another model in time.", {}),
    ],
  },
  {
    id: "laundromat-runway", category: "chance", mood: "comedy", title: "Judged at the laundromat", cast: "Three aunties waiting for their washing", expression: "Smug",
    story: "You're filming a pretend catwalk between the washing machines. Three aunties waiting for their washing start giving you marks out of ten. Do you keep them in?", reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch("Let them judge", "You get a 4, a 6 and \"put a jacket on, love\". People love the aunties and follow you after watching.", { size: { fans: 2 } }),
      ch("Ask them to stop", "They film you asking, and post it. In their video you look a bit rude, and some people comment to say so.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "rain-shoot", category: "chance", mood: "opportunity", title: "Rain on your shoot", cast: "A sudden downpour", expression: "Upset",
    story: "It starts raining hard as soon as you've set up to take photos. The light looks beautiful, but your clothes and your phone will get wet.", reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch("Shoot in the rain", "The photos look like they're from a film. People share them and follow you.", { size: { fans: 2 }, rolled: { bad: { outcome: "The photos are too dark to use well, and your outfit is ruined. It costs you $40 and some fans don't like the result.", change: { money: -40 }, size: { fans: -1 } } } }),
      ch("Call it off", "You pack up and go home dry. You have no photos today.", {}),
    ],
  },
  {
    id: "creator-dinner", category: "chance", mood: "opportunity", title: "A dinner for creators", cast: "Twelve creators at a restaurant", expression: "Delighted", minTier: "Micro",
    story: "You're invited to a dinner with twelve other creators. You'd pay $40 for your meal, but it's a good way to meet people with bigger followings.",
    choices: [
      ch("Go to the dinner", "You get on well with people and they tag you in their posts. Their followers come to look at you, and many stay.", { change: { money: -40 }, size: { fans: 2 }, rolled: { bad: { outcome: "You spill a drink on one of the bigger creators and someone posts the clip. People laugh at you and some fans leave.", change: { money: -40 }, size: { fans: -1, haters: 2 } } } }),
      ch("Stay home", "You save the $40 and watch their videos of the evening from bed.", {}),
    ],
  },
  {
    id: "laugh-sound", category: "chance", mood: "comedy", title: "Your laugh is a trend", cast: "Thousands of videos using your laugh", expression: "Shocked",
    story: "Someone took your laugh from an old video, and now thousands of people are using it as a sound. Most of them don't know it's you.", reactsTo: ["content:short-video"],
    choices: [
      ch("Say it's you", "You post the original video. \"WAIT that's you??\" A lot of people follow you, and a few make fun of how you laugh.", { size: { fans: 3, haters: 1 } }),
      ch("Ask to be paid", "Flaunt pays you $40 for the sound. People think it's petty to charge for a laugh, and you get some haters.", { change: { money: 40 }, size: { haters: 2 } }),
    ],
  },
  {
    id: "neighbour-cat", category: "chance", mood: "comedy", title: "The cat won't move", cast: "Your neighbour's cat", expression: "Delighted",
    story: "You put your outfit down for a photo, and your neighbour's cat has gone to sleep on it. You need that photo today.",
    choices: [
      ch("Include the cat", "You take the photo with the cat in it. People think it's sweet, and you get new fans who hope to see it again.", { size: { fans: 2 } }),
      ch("Move the cat", "The cat scratches you and runs off with cat hair all over your outfit. You don't post anything, and a few fans who were waiting leave.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "meme-template", category: "chance", mood: "comedy", title: "You're a meme again", cast: "Memes all over the internet", expression: "Shocked",
    story: "Someone took a screenshot of your shocked face, and now people are using it in jokes about everything from exams to breakups.",
    choices: [
      ch("Share the best ones", "People like that you can laugh at yourself, and a lot of them follow you. Some keep being mean about your face.", { size: { fans: 3, haters: 2 } }),
      ch("Ask people to stop", "Now they make memes about you asking. Some fans feel awkward and leave, and you get a few new haters.", { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "day-one-post", category: "chance", mood: "comedy", title: "Someone found an old photo", cast: "An embarrassing old post", expression: "Upset",
    story: "Someone found a photo on an account you'd forgotten about. You're wearing a hat you thought was cool, and the caption is \"just being me\". People are sharing it.",
    choices: [
      ch("Laugh about it", "You post it yourself, next to a new photo. People share their own old photos in the comments, and many follow you.", { size: { fans: 2 } }),
      ch("Delete it", "People have already saved it. Some of them tease you more because you tried to hide it.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "tailor-offer", category: "chance", mood: "opportunity", title: "A tailor wants a mention", cast: "A local tailor", expression: "Happy", niche: "Fashion",
    story: "A local tailor offers to fix your clothes for free and give you $30, if you tell your followers about the shop.",
    choices: [
      ch("Tell your followers", "You get your $30 and clothes that fit better. The shop gets new customers, and a few people follow you.", { change: { money: 30 }, size: { fans: 1 } }),
      ch("Say no thanks", "The tailor understands and gives you a card. Your posts stay free of adverts.", {}),
    ],
  },
  {
    id: "street-interview", category: "chance", mood: "opportunity", title: "Rate My Fit stops you", cast: "A street interviewer with a microphone", expression: "Smug", reactsTo: ["risk:location"],
    story: "Rate My Fit, a street-style show with 400,000 followers, stops you with a camera. \"How much did your whole outfit cost?\"",
    choices: [
      ch("Answer the question", "You tell them the prices and where you got everything. Viewers like how relaxed you are, and they follow you.", { size: { fans: 2 }, rolled: { bad: { outcome: "You're nervous and say it cost much more than it did. Someone finds the real prices, and people call you a liar.", size: { fans: -1, haters: 2 } }, unique: { outcome: "The interviewer likes you so much that you're asked to be a regular guest. Lots of viewers follow you, and you'll see them again.", size: { fans: 3 }, flag: "regular:street-interview" } } }),
      ch("Run away", "They post the clip of you running off. People make fun of you in the comments.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "mistaken-celebrity", category: "chance", mood: "comedy", title: "Mistaken for an actor", cast: "A tourist with a selfie stick", expression: "Smug",
    story: "A tourist thinks you're a famous actor and wants a selfie. The rest of the family is on the way over too.",
    choices: [
      ch("Play along", "You smile for the photo. They work out who you really are later, find it funny and follow you.", { size: { fans: 1 }, rolled: { bad: { outcome: "The real actor's fans see the photo and say you're pretending to be someone else. They fill your comments with complaints.", size: { haters: 2 } } } }),
      ch("Tell them the truth", "They laugh and ask for a photo anyway. They look you up and follow you.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "compliment-chain", category: "chance", mood: "opportunity", title: "Your comments are lovely", cast: "Kind people in your comments", expression: "Delighted",
    story: "People in your comments have started saying nice things to each other. It's been going all day and nobody has been rude. Do you join in?",
    choices: [
      ch("Reply to everyone", "It takes an hour and people really notice. You get new fans, and even some of your haters are kinder.", { size: { fans: 2, haters: -1 } }),
      ch("Share a screenshot", "You post it with \"best comments ever\". It makes a few new people follow you.", { size: { fans: 1 } }),
    ],
  },
  {
    id: "mannequin-moved", category: "chance", mood: "comedy", title: "The mannequin was a person", cast: "A woman who works at the shop", expression: "Shocked", reactsTo: ["risk:location"],
    story: "You filmed yourself in front of a shop window. When you watch it back, one of the mannequins moves. It was a woman who works there, standing very still. It's really funny.",
    choices: [
      ch("Post the video", "People watch it again and again to see her move. She thinks it's funny too, and lots of people follow you.", { size: { fans: 2 } }),
      ch("Ask her first", "She doesn't want to be online, so you delete the video. She thanks you for asking.", {}),
    ],
  },
  {
    id: "karaoke-leak", category: "chance", mood: "comedy", title: "Your karaoke video is out", cast: "Your best friend", expression: "Upset",
    story: "Brian, your best friend, posted a video of you singing karaoke. You're giving it everything, and you're badly out of tune. He thought it was sweet.",
    choices: [
      ch("Share it yourself", "People love how much fun you're having, and they follow you. Some leave mean comments about your singing.", { size: { fans: 2, haters: 1 } }),
      ch("Make him delete it", "Brian says sorry and takes it down. Someone had saved it already, and now people share it to tease you.", { size: { haters: 2 } }),
    ],
  },
  {
    id: "sample-sale", category: "chance", mood: "opportunity", title: "The last one on the rack", cast: "A crowd at a sample sale", expression: "Shocked", niche: "Fashion", reactsTo: ["trend:"],
    story: "You're at a designer sample sale and there's one piece left that everyone wants. It's $50, and a woman is reaching for it at the same time as you.",
    choices: [
      ch("Grab it first", "You pay $50 and post it. New people follow for the outfit. The woman comments that you pulled it out of her hands, and some take her side.", { change: { money: -50 }, size: { fans: 2, haters: 1 } }),
      ch("Film the crowd instead", "You film people running for the racks and talk over it. Everyone who's been to a sale like that shares it, and many follow you.", { size: { fans: 2 } }),
    ],
  },
  {
    id: "tiny-podcast", category: "chance", mood: "opportunity", title: "A small podcast invites you", cast: "A podcaster with a microphone", expression: "Happy",
    story: "Someone with a very small podcast wants you as a guest. Only about thirty people listen, but the host has clearly done their homework on you.",
    choices: [
      ch("Do the episode", "It's a good chat and the listeners like you. A few of them follow you.", { size: { fans: 1 }, rolled: { bad: { outcome: "You talk too much about someone you used to date, and they hear it. They post about it, and people say you went too far.", size: { haters: 1 } }, unique: { outcome: "One of the listeners is a magazine editor. She shares the episode, lots of people follow you, and she wants to meet you soon.", size: { fans: 3 }, flag: "contact:editor" } } }),
      ch("Decline", "You thank them and say no. They invite someone else.", {}),
    ],
  },
  {
    id: "brand-dm-typo", category: "chance", mood: "comedy", title: "$5,000, or was it $50?", cast: "A DM from a brand intern", expression: "Smug",
    story: "A brand messages you: \"We'd love to pay you $5000 for a post!\" Then: \"sorry, $50. it's my first week. please don't share this\"",
    choices: [
      ch("Share the screenshot", "People find it funny and follow you. Others say it was unkind to embarrass someone in their first week.", { size: { fans: 2, haters: 1 } }),
      ch("Accept the $50", "You make the post and get $50. The intern thanks you for being nice about it.", { change: { money: 50 } }),
    ],
  },
  {
    id: "algorithm-blessing", category: "chance", mood: "opportunity", title: "Your posts are taking off", cast: "The Flaunt feed", expression: "Delighted",
    story: "Flaunt is suddenly showing your old posts to far more people than usual. You don't know why, and it might not last. What do you do while they're watching?",
    choices: [
      ch("Post another one", "You post something people already like from you. The new visitors enjoy it and lots of them follow.", { size: { fans: 2 } }),
      ch("Try something new", "You post an idea you've never dared to try. The new visitors like it and follow you.", { size: { fans: 2 }, rolled: { bad: { outcome: "The new visitors don't understand it and make fun of it. Some of your fans don't like it either and leave.", size: { fans: -1, haters: 1 } }, unique: { outcome: "Other creators copy the idea and say it came from you. A lot of people follow you because of it.", size: { fans: 3 } } } }),
    ],
  },
];

// ── Chance: trouble (24) ─────────────────────────────────────

const TROUBLE: GameEvent[] = [
  // Outrage (7)
  {
    id: "stitched-out-of-context", category: "chance", mood: "trouble", trouble: "Outrage", title: "Your words were cut short", cast: "An account that posts angry videos", expression: "Shocked",
    story: "Someone used half of your sentence in their video. You said \"some people are so lazy, and by people I mean me\". They cut the last part, and now people are angry.", reactsTo: ["tone:spicy"],
    choices: [
      ch("Post the full sentence", "Most people see that you were joking about yourself, and it calms down. A few fans leave anyway.", { change: { heat: -4 }, size: { fans: -1 } }),
      ch("Refuse to explain", "You say people should check before they get angry. A few people follow you for that, but many more turn against you.", { change: heat(8, "Outrage"), size: { fans: 1, haters: 2 } }),
    ],
  },
  {
    id: "fake-fur", category: "chance", mood: "trouble", trouble: "Outrage", title: "They think it's real fur", cast: "Hundreds of angry comments", expression: "Upset", niche: "Fashion",
    story: "You wore a fake fur coat in a photo and it looks real. Hundreds of people are angry because they think an animal died for it.", reactsTo: ["content:photo"],
    choices: [
      ch("Show the label", "The label says 100% polyester. Most people calm down and some say sorry. A few fans leave because they don't like the look of fur at all.", { change: { heat: -5 }, size: { fans: -1 } }),
      ch("Ignore it", "People take your silence as a yes. Some fans leave and a lot of people post against you.", { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "socks-sandals", category: "chance", mood: "trouble", trouble: "Outrage", title: "An old post is back", cast: "Your old post, shared again", expression: "Upset",
    story: "Years ago you posted that a famous singer's album was \"unlistenable\". Her fans have just found it, and they're filling your comments.",
    choices: [
      ch("Apologise to her fans", "You say it was unkind. Most of them accept it and stop. A few of your own fans think you shouldn't have said sorry.", { change: { heat: -5 }, size: { fans: -1 } }),
      ch("Defend your opinion", "You say you're allowed to dislike an album. Her fans don't agree, and a lot of them start posting against you.", { change: heat(8, "Outrage"), size: { haters: 2 }, rolled: { bad: { outcome: "The singer shares your post herself and says it hurt. Many of your fans leave and the anger gets worse.", change: heat(12, "Outrage"), size: { fans: -2, haters: 2 } }, unique: { outcome: "Lots of people say they never liked the album either and follow you for being honest. Her fans are still furious.", size: { fans: 3, haters: 2 } } } }),
    ],
  },
  {
    id: "barista-clip", category: "chance", mood: "trouble", trouble: "Outrage", title: "A clip makes you look rude", cast: "An edited clip of you", expression: "Shocked",
    story: "A clip shows you sighing at a barista. In the full video you're sighing at your phone, and you thank her a moment later. Most people have only seen the short one.",
    choices: [
      ch("Post the full clip", "People see what really happened and the anger dies down. A few fans had already left.", { change: { heat: -6 }, size: { fans: -1 } }),
      ch("Say nothing", "The barista says you were nice, but hardly anyone sees it. More people get angry, and a lot of fans leave.", { change: heat(8, "Outrage"), size: { fans: -2 } }),
    ],
  },
  {
    id: "giveaway-bot", category: "chance", mood: "trouble", trouble: "Outrage", title: "A bot won your giveaway", cast: "@winner_8842193 (a bot)", expression: "Upset",
    story: "You ran a giveaway and the winner turns out to be a fake account. The real people who entered have noticed, and they want you to fix it.",
    choices: [
      ch("Draw a new winner", "You buy another prize for $40 and a real person wins it. People see you were fair, and a few more follow you.", { change: { money: -40 }, size: { fans: 1 } }),
      ch("Leave it", "People say the giveaway was fake from the start. Some fans leave and others post angry comments.", { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "big-account-shade", category: "chance", mood: "trouble", trouble: "Outrage", title: "A big creator insulted you", cast: "@nova.void (big name)", expression: "Upset",
    story: "@nova.void, a streamer with far more followers than you, shared your latest post with one word: \"mid\". Lots of people are liking it and waiting for your answer.",
    choices: [
      ch("Reply kindly", "You write \"fair, I'll try harder next time\". People like how you took it, and a few of them follow you.", { change: { heat: -3 }, size: { fans: 1 } }),
      ch("Insult them back", "Your reply gets shared a lot. Many people follow you for it, and Nova's fans turn against you.", { change: heat(10, "Outrage"), size: { fans: 2, haters: 2 }, rolled: { bad: { outcome: "Nova's fans go through your old posts and share the worst ones. You lose a lot of fans and get even more haters.", change: heat(12, "Outrage"), size: { fans: -2, haters: 3 } } } }),
      ch("Stay silent", "People move on after a while. A few fans agree with Nova and leave.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "holiday-mixup", category: "chance", mood: "trouble", trouble: "Outrage", title: "You got the holiday wrong", cast: "Comments correcting your post", expression: "Shocked",
    story: "You wished your followers a happy holiday and used the wrong name for it. People who celebrate it are telling you in the comments, and some are upset.",
    choices: [
      ch("Say sorry", "You fix the post and thank the people who told you. Most of them are kind about it, but a few fans leave.", { size: { fans: -1 } }),
      ch("Call it a joke", "Nobody believes you, and it isn't something to joke about. Now a lot more people are angry with you.", { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },

  // Legal (6)
  {
    id: "music-claim", category: "chance", mood: "trouble", trouble: "Legal", title: "A copyright claim", cast: "A claim from a record label", expression: "Upset", reactsTo: ["risk:copyrightMusic"],
    story: "You used a song you don't have the rights to in your video, and the record label has made a claim. You can remove the sound or argue that you're allowed to use it.",
    choices: [
      ch("Mute the video", "The claim is dropped. The video isn't as good without the song, and a few fans lose interest.", { size: { fans: -1 } }),
      ch("Dispute the claim", "The label backs down and your video stays up. The dispute stays on your account's record.", { change: heat(6, "Legal"), rolled: { bad: { outcome: "You lose. The video is taken down, you pay $50, and many fans leave because they think you stole the song.", change: { heat: 12, trouble: "Legal", money: -50 }, size: { fans: -2 } }, unique: { outcome: "People hear about it and support you, and many of them follow. You can take it further: Copyright appeal is open in Action → Special.", opensSpecial: "copyright-appeal", size: { fans: 2 } } } }),
    ],
  },
  {
    id: "landmark-fine", category: "chance", mood: "trouble", trouble: "Legal", title: "You can't film here", cast: "Gerald, a security guard", expression: "Upset", reactsTo: ["risk:landmark"],
    story: "Gerald, the security guard at the landmark, says you need a permit to film here. He's polite about it, but the fine is $60.",
    choices: [
      ch("Pay the fine", "You pay $60 and Gerald thanks you for making it easy. You can go, and nothing more comes of it.", { change: { money: -60 } }),
      ch("Argue with Gerald", "You keep filming while you argue. A few people follow you for it, others think you were rude to him, and he reports you.", { change: heat(10, "Legal"), size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: "Gerald's body camera recorded all of it, and the video gets out. You look really rude, and a lot of fans leave.", change: heat(14, "Legal"), size: { fans: -2, haters: 2 } } } }),
      ch("Come back at night", "You say sorry and leave, but you notice when Gerald takes his break. Sneak into the landmark is open in Action → Special.", { opensSpecial: "sneak-landmark" }),
    ],
  },
  {
    id: "knockoff-dm", category: "chance", mood: "trouble", trouble: "Legal", title: "Your bag might be fake", cast: "A DM from a luxury brand's lawyer", expression: "Shocked", niche: "Fashion",
    story: "A luxury brand's lawyer messages you. The bag in your post is a fake with their logo on it, which you didn't know. They want the post removed.",
    choices: [
      ch("Take the post down", "The lawyer is satisfied. Some fans notice that the post is gone, find out why and leave.", { size: { fans: -1 } }),
      ch("Say it's a parody", "The lawyer doesn't accept that and keeps writing to you. A few people follow you for standing up to them, others laugh at your fake bag.", { change: heat(10, "Legal"), size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "forgot-ad", category: "chance", mood: "trouble", trouble: "Legal", title: "You forgot the #ad", cast: "A consumer watchdog", expression: "Upset", reactsTo: ["content:gifted", "content:brand-deal"],
    story: "A brand gave you something for your post, but you didn't mark it as an advert. A consumer watchdog has noticed and is asking you about it in public.",
    choices: [
      ch("Add it and apologise", "You add #ad and say sorry, and the watchdog leaves it there. A few fans feel misled and unfollow you.", { size: { fans: -1 } }),
      ch("Leave it", "The watchdog reports you for hiding an advert. Some people start calling you dishonest.", { change: heat(8, "Legal"), size: { haters: 1 } }),
    ],
  },
  {
    id: "street-permit", category: "chance", mood: "trouble", trouble: "Legal", title: "Do you have a permit?", cast: "A council officer with a clipboard", expression: "Shocked", reactsTo: ["risk:location"],
    story: "A council officer stops you while you're filming in the street. You need a permit, and you don't have one. It costs $30.",
    choices: [
      ch("Buy a permit", "You pay $30 and finish filming with no trouble.", { change: { money: -30 } }),
      ch("Film anyway", "The video turns out well and lots of people follow you. The officer wrote down your name, so expect a letter next week.", { followUp: "permit-letter", followUpDays: 7, change: heat(8, "Legal"), size: { fans: 2 } }),
    ],
  },
  {
    id: "fine-print", category: "chance", mood: "trouble", trouble: "Legal", title: "Read the contract first", cast: "A brand rep with a long contract", expression: "Smug",
    story: "A brand you've never heard of offers you $120. Page 14 of the contract says they can use your face on anything, anywhere, for ever.",
    choices: [
      ch("Decline", "You turn down the $120. Nobody can use your face without asking you.", {}),
      ch("Sign it", "They pay you $120. From now on they can put your face on anything they like, and you may see it somewhere you don't expect.", { change: { money: 120, heat: 12, trouble: "Legal" }, flag: "contract:face", rolled: { bad: { outcome: "They pay you $120 and put your face on a face cream that gives people a rash. Many fans are upset with you and leave.", change: { money: 120, heat: 16, trouble: "Legal" }, size: { fans: -2, haters: 2 } } } }),
    ],
  },

  // Obsession (5, plus "A fan keeps showing up")
  {
    id: "knows-shoe-size", category: "chance", mood: "trouble", trouble: "Obsession", title: "A fan knows too much", cast: "@number1fan_forever", expression: "Shocked",
    story: "A fan messages you: \"your shoes look too small. you're a size 7, right?\" They're right, but you've never told anyone your shoe size.",
    choices: [
      ch("Set a boundary", "You ask fans, kindly, not to look into your private life. Most understand, and a few are offended and leave.", { change: { heat: -5 }, size: { fans: -1 } }),
      ch("Thank them", "They tell everyone you replied, and a few more people follow you. Then they send you shoes, and start asking more personal questions.", { change: heat(8, "Obsession"), size: { fans: 1 } }),
    ],
  },
  {
    id: "doppelganger", category: "chance", mood: "trouble", trouble: "Obsession", title: "A fan copies your outfits", cast: "A fan who dresses exactly like you", expression: "Shocked", niche: "Fashion",
    story: "A fan has been copying your outfits every day, right down to the hair. People in your comments are asking which one of you is real.",
    choices: [
      ch("Take a photo together", "People love seeing the two of you side by side, and many follow you. The fan now wants to do everything with you.", { change: heat(6, "Obsession"), size: { fans: 2 } }),
      ch("Ask them to stop", "They post a video, close to tears, about what you said. Some fans think you were unkind and leave, and others criticise you.", { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "concerning-fan-art", category: "chance", mood: "trouble", trouble: "Obsession", title: "Your street is in the drawing", cast: "A fan who draws", expression: "Upset",
    story: "A fan drew a beautiful portrait of you and wants you to share it. Then you notice that the street in the background is the one you live on.",
    choices: [
      ch("Ask for a change", "They're sorry and paint over the street. You feel safer, and they're still a fan.", { change: { heat: -4 } }),
      ch("Share it anyway", "People love the portrait and lots of them follow you. Some of them also work out where you live.", { change: heat(10, "Obsession"), size: { fans: 2 } }),
    ],
  },
  {
    id: "cafe-sleuths", category: "chance", mood: "trouble", trouble: "Obsession", title: "Fans found your café", cast: "Fans outside your café", expression: "Shocked", reactsTo: ["risk:location"],
    story: "Fans worked out which café you go to from the background of your photos. Now there's a queue of them outside, hoping to meet you.",
    choices: [
      ch("Change cafés", "You find a quieter place. A few fans who waited for you are disappointed and leave.", { size: { fans: -1 } }),
      ch("Keep going there", "You say hello to people while you get your coffee. A few more follow you, but you're never alone there now.", { change: heat(8, "Obsession"), size: { fans: 1 }, rolled: { bad: { outcome: "Someone follows you home \"just to say hi\". It scares you, so you stay away for a while, and some fans leave.", change: heat(14, "Obsession"), size: { fans: -1 } } } }),
    ],
  },
  {
    id: "forty-two-parcels", category: "chance", mood: "trouble", trouble: "Obsession", title: "Fans know your address", cast: "A courier with a pile of parcels", expression: "Shocked",
    story: "Forty-two parcels from fans arrive at your door. It's kind of them, but you never gave anyone your home address.",
    choices: [
      ch("Donate them", "You give everything to charity and ask fans not to send things to your home. People think that's a good idea, and a few follow you.", { change: { heat: -3 }, size: { fans: 1 } }),
      ch("Unbox them on camera", "People love the video and lots of them follow you. Now even more fans want your address so they can send something.", { change: heat(8, "Obsession"), size: { fans: 2 } }),
    ],
  },

  // Burnout (6)
  {
    id: "posting-streak", category: "chance", mood: "trouble", trouble: "Burnout", title: "Too tired to post", cast: "Your Flaunt app at 2am", expression: "Upset",
    story: "It's 2am and you've been working on posts for weeks without a real break. You feel you should put up one more before you sleep.",
    choices: [
      ch("Go to sleep", "You get a proper night's sleep and feel much better. A few fans leave because there was nothing new.", { change: { heat: -6 }, size: { fans: -1 } }),
      ch("Post anyway", "You post a tired selfie. A few people follow you, but you hardly sleep and feel awful the next day.", { change: heat(8, "Burnout"), size: { fans: 1 } }),
    ],
  },
  {
    id: "caption-fog", category: "chance", mood: "trouble", trouble: "Burnout", title: "You posted by accident", cast: "Your post, captioned \"asdfgh\"", expression: "Shocked",
    story: "You were so tired that you posted a photo with the caption \"asdfgh\". You don't remember doing it, and people are already liking it.",
    choices: [
      ch("Delete it", "It's gone, and nobody asks about it. You could do with some rest.", {}),
      ch("Leave it up", "\"this is exactly how my week feels\" People enjoy it and follow you. You keep checking it when you should be resting.", { change: heat(4, "Burnout"), rolled: { bad: { outcome: "People think something is wrong and ask if you're OK. Some fans find it worrying and leave, and others make fun of you.", change: heat(6, "Burnout"), size: { fans: -1, haters: 1 } } }, size: { fans: 2 } }),
    ],
  },
  {
    id: "asleep-on-camera", category: "chance", mood: "trouble", trouble: "Burnout", title: "You fell asleep filming", cast: "Your video, still recording", expression: "Upset", reactsTo: ["content:livestream", "content:short-video"],
    story: "You were so tired that you fell asleep in the middle of filming. By the time you woke up, people had already seen you snoring.",
    choices: [
      ch("Laugh about it", "You post the best bit yourself. \"me after every shift\" People see themselves in it, and a few follow you.", { size: { fans: 1 } }),
      ch("Say it was planned", "You say it was a sleep video. Nobody believes you and some people make fun of you. Now you're tired and embarrassed.", { change: heat(4, "Burnout"), size: { haters: 1 } }),
    ],
  },
  {
    id: "overbooked", category: "chance", mood: "trouble", trouble: "Burnout", title: "Three shoots in one day", cast: "Your full calendar", expression: "Upset",
    story: "You said yes to three brands, and all three want you this afternoon. You could rush between them or let two of them down.",
    choices: [
      ch("Do all three", "You get to all three and earn $60. By the evening you're completely worn out.", { change: { money: 60, heat: 10, trouble: "Burnout" } }),
      ch("Cancel two", "You do one of them properly. One of the others complains about you in public, and a few fans leave.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "3am-comments", category: "chance", mood: "trouble", trouble: "Burnout", title: "Reading comments at 3am", cast: "The comments on your posts", expression: "Upset",
    story: "It's 3am and you can't stop reading the mean comments. One says you're only known because you fell off a boat. You could answer them, or stop.",
    choices: [
      ch("Put the phone down", "It's hard, but you do it and get some sleep. The comments bother you less in the morning.", { change: { heat: -4 } }),
      ch("Reply to every hater", "You argue until it gets light. You're exhausted, and your replies bring in more haters.", { change: heat(8, "Burnout"), size: { haters: 2 } }),
    ],
  },
  {
    id: "friend-intervention", category: "chance", mood: "trouble", trouble: "Burnout", title: "Your friends are worried", cast: "Three of your friends", expression: "Upset",
    story: "Three of your friends have come over to talk. They say you're always on your phone, even at dinner, and they miss you. They want you to take a day off.",
    choices: [
      ch("Take a day off", "You spend the day with them and don't post. You feel like yourself again. A few fans leave because you were quiet.", { change: { heat: -10 }, size: { fans: -1 } }),
      ch("Promise to rest later", "They don't believe you, and you go back to work. You post and get a few new fans, but you're more tired than before.", { change: heat(6, "Burnout"), size: { fans: 1 } }),
    ],
  },
];

// ── Event stories: 3 beats each, one after another (approved Dec 14) ──

const STORIES: GameEvent[] = [
  // The Vintage Jacket
  {
    id: "jacket-1", category: "chance", mood: "opportunity", title: "A jacket with a name inside", cast: "A vintage jacket (story 1 of 3)", expression: "Delighted", niche: "Fashion", repeat: "once", reactsTo: ["risk:location", "trend:"],
    story: "You find a perfect vintage jacket for $20 in a thrift shop. Someone has sewn a name inside: \"Margot\". You wonder who she was.",
    choices: [
      ch("Buy it, post it", "You spend $20 and show people the jacket and the name inside. Lots of people follow you because they want to know who Margot is.", { change: { money: -20 }, size: { fans: 2 }, followUp: "jacket-2", followUpDays: 2, flag: "story:jacket" }),
      ch("Leave it there", "You put it back. Someone else will find it.", {}),
    ],
  },
  {
    id: "jacket-2", category: "stat", title: "Who is Margot?", cast: "The vintage jacket (story 2 of 3)", expression: "Shocked",
    story: "The vintage jacket you bought is a hit, and everyone keeps asking about \"Margot\", the name sewn inside. Someone says it may still matter to her family. Do you keep looking?",
    choices: [
      ch("Keep wearing it", "You wear it again and ask people to help find her. Many follow the search. Some say you're using her for attention. Someone thinks they know her.", { size: { fans: 2, haters: 1 }, followUp: "jacket-3", followUpDays: 2 }),
      ch("Return the jacket", "You take it back to the shop in case her family comes looking. Some fans wanted to know how it ended, and they leave.", { size: { fans: -1 } }),
    ],
  },
  {
    id: "jacket-3", category: "stat", trouble: "Obsession", title: "Margot saw your post", cast: "A 90-year-old former model (story 3 of 3)", expression: "Delighted",
    story: "Margot, whose name is sewn into your vintage jacket, has seen your posts and come to meet you. She's 90 and used to be a model. \"I'd love to wear it once more, for one last photo.\"",
    choices: [
      ch("Take photos together", "She shows you how to pose, and the photos are beautiful. People love her and a lot of them follow you.", { size: { fans: 3 }, flag: "story:jacket-done", feedPost: "Margot wore this jacket first. Today she wore it again 🖤" }),
      ch("Keep the jacket", "You say no and keep it. Margot's grandchildren post about it, and people are furious with you. A few follow you for the drama.", { change: heat(8, "Outrage"), size: { fans: 1, haters: 3 } }),
    ],
  },
  // Grandma Joins Flaunt
  {
    id: "grandma-1", category: "chance", mood: "comedy", title: "Grandma joined Flaunt", cast: "Your grandma (story 1 of 3)", expression: "Shocked", repeat: "once", minTier: "Micro",
    story: "Your grandma has made a Flaunt account. She left a comment on your best post: \"Looking lovely darling. Please call me.\" Thousands of people have liked it.",
    choices: [
      ch("Welcome her publicly", "You introduce her to everyone. People think she's sweet and a few follow you. She says she's going to post her own video.", { size: { fans: 1 }, followUp: "grandma-2", followUpDays: 2, flag: "story:grandma" }),
      ch("Pretend she's a stranger", "She posts your baby photos to prove she's your grandma. People tease you about them.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "grandma-2", category: "stat", title: "Grandma is going viral", cast: "Your grandma, knitting (story 2 of 3)", expression: "Shocked",
    story: "Your grandma, who joined Flaunt a few days ago, posted a knitting video. It got more likes in an hour than your last few posts. She wants to know what that means.",
    choices: [
      ch("Make a video together", "She teaches you to knit on camera. People love the two of you and follow you both. A yarn company has been watching her too.", { size: { fans: 2 }, followUp: "grandma-3", followUpDays: 2 }),
      ch("Make your own version", "You post a knitting video too, and you can't knit. A few people find it funny and follow you. Others say you're copying her.", { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: "People compare your video with Grandma's, and hers is much better. Some fans leave, and others say you're jealous of her.", size: { fans: -2, haters: 1 } } } }),
    ],
  },
  {
    id: "grandma-3", category: "stat", title: "A brand wants Grandma", cast: "Grandma and a yarn company (story 3 of 3)", expression: "Delighted",
    story: "After her knitting videos did so well, a yarn company wants to pay your grandma for an advert. She'd like you to be her manager.",
    choices: [
      ch("Be her manager", "You get her a good deal and earn $80. People love that you work together, and lots of them follow you.", { change: { money: 80 }, size: { fans: 2 }, flag: "story:grandma-done", feedPost: "my grandma got a brand deal and i got to be her manager 🧶" }),
      ch("Complain about it online", "You post that it isn't fair she got a deal so fast. People can't believe you'd say that about your own grandma, and a lot of fans leave.", { change: heat(8, "Outrage"), size: { fans: -2, haters: 3 } }),
    ],
  },
];

// ── Stat-triggered (SD 9.7) ──────────────────────────────────

const STAT: GameEvent[] = [
  {
    id: "first-hater-wave", category: "stat", title: "Your first 100 haters", cast: "Angry comments from strangers", expression: "Shocked",
    story: "You now have 100 haters: followers who don't like you but still watch, comment and share. That still brings your posts to more people. What do you do about them?",
    choices: [
      ch("Joke with them", "You thank them for watching so closely. A few people like your answer and follow you, and a few more haters turn up too.", { size: { fans: 1, haters: 1 } }),
      ch("Block the worst ones", "A lot of them are gone and your comments are calmer.", { change: { heat: -3 }, size: { haters: -2 } }),
    ],
  },
  {
    id: "outnumbered", category: "stat", title: "More haters than fans", cast: "Your follower count", expression: "Upset",
    story: "You now have more haters than fans. Most of the people following you don't like you. You can enjoy the attention or try to change their minds.",
    choices: [
      ch("Enjoy being disliked", "You post things you know will annoy people. It works, and a lot more haters follow you. People are starting to see you as a villain.", { change: heat(6, "Outrage"), size: { haters: 2 }, flag: "arc:villain" }),
      ch("Try to do better", "You post an honest video about doing better. Some people believe you and follow you. They'll be watching to see if you mean it.", { change: { heat: -5 }, size: { fans: 1 }, flag: "arc:redemption", rolled: { bad: { outcome: "People think your apology is fake and share it to make fun of you. Even some of your fans leave.", size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "getting-noticed", category: "stat", title: "People are talking about you", cast: "Comments from people you don't know", expression: "Smug",
    story: "Your Heat just passed 25. That means people who don't follow you are talking about you. If Heat gets too high, it can cost you followers or money.",
    choices: [
      ch("Keep a low profile", "You post something quiet and harmless. People find something else to talk about.", { change: { heat: -4 } }),
      ch("Enjoy the attention", "You post more of what got them talking. A few new people follow you, and the talk gets a little louder.", { change: heat(3, "Outrage"), size: { fans: 1 } }),
    ],
  },
  {
    id: "internet-circling", category: "stat", title: "Everyone has an opinion", cast: "Videos and posts about you", expression: "Shocked",
    story: "Your Heat just passed 75. People you've never heard of are making videos about you. If Heat reaches 100, you'll have a meltdown and lose followers or money, or gain a lot of haters.",
    choices: [
      ch("Go quiet", "You stop posting for a bit and people start to move on. A few fans leave while you're away.", { change: { heat: -10 }, size: { fans: -1 } }),
      ch("Reply to the videos", "You answer them one by one. Lots of people follow you to watch it, and just as many are angry with you.", { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 } }),
    ],
  },
  {
    id: "fall-from-grace", category: "stat", title: "Your reputation got worse", cast: "The comments on your account", expression: "Upset",
    story: "More of your followers dislike you than before, so your reputation has dropped. Some options in events will change because of it. How do you respond?",
    choices: [
      ch("Accept it", "You stop trying to please everyone. You get a few new haters who think you don't care.", { size: { haters: 1 } }),
      ch("Post an honest video", "You talk about what went wrong. Some people respect it and follow you, and things calm down.", { change: { heat: -5 }, size: { fans: 1 }, rolled: { bad: { outcome: "People think you're acting. \"not one real tear\" is the top comment, and you get more haters.", size: { haters: 2 } } } }),
    ],
  },
  {
    id: "redemption", category: "stat", title: "Your reputation got better", cast: "Kinder comments on your posts", expression: "Delighted",
    story: "More of your followers like you than before, so your reputation has gone up. People have started writing nicer comments.",
    choices: [
      ch("Say a quiet thanks", "You thank a few people in the comments. They notice, and some new fans follow you.", { size: { fans: 1 } }),
      ch("Post about your progress", "You talk about what you've learned. People find it honest and many of them follow you.", { size: { fans: 2 }, rolled: { bad: { outcome: "People say you're praising yourself too much, and you get a few new haters.", size: { haters: 1 } } } }),
    ],
  },
  {
    id: "rich-and-tempted", category: "stat", trouble: "Legal", title: "Yin has an investment", cast: "Yin, the cat from the mystery van", expression: "Smug",
    story: "Yin, one of the cats who run the mystery van, knows you have money. He wants you to buy digital trading cards. \"Everyone will want them next week.\" You could lose $100.",
    choices: [
      ch("Buy the cards", "The price shoots up. You sell in time and make $300.", { change: { money: 300 }, rolled: { bad: { outcome: "The cards are suddenly worth nothing and you lose $100. It was a scam, and investigators want to know what you had to do with it.", change: { money: -100, heat: 12, trouble: "Legal" } }, unique: { outcome: "You lose $100, but you post an honest video about falling for it. People like you for admitting it, and lots of them follow you.", change: { money: -100 }, size: { fans: 3 } } } }),
      ch("Decline politely", "Yin says you'll be sorry. You keep your $100.", {}),
    ],
  },
  {
    id: "wholesome-call", category: "stat", title: "A shelter asks for help", cast: "A woman from an animal shelter", expression: "Happy",
    story: "An animal shelter wants you to host a charity livestream, because people trust you. It would help them find homes for some puppies. You'd give $30 to start it off.",
    choices: [
      ch("Host the stream", "People donate, and several puppies find a home. It feels good, and a lot of new people follow you.", { change: { money: -30, heat: -5 }, size: { fans: 3 } }),
      ch("Say you're too busy", "They understand and ask another creator.", {}),
    ],
  },
  {
    id: "hide-haters", category: "stat", title: "A crowd outside your home", cast: "Angry people outside your building", expression: "Shocked",
    story: "You're Infamous and your Heat is above 75, so people don't only shout at you online now. Some of them are outside your building, filming your window.",
    choices: [
      ch("Find a way out", "You find a back door. Hide from the haters is now open in Action → Special.", { opensSpecial: "hide-from-haters" }),
      ch("Face them", "You wave from the window. They film it and post it, and even more people are angry with you.", { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },
];

// ── Meltdowns (SD 3.9): forced, one choice, the variant's loss ──

const meltdown = (id: string, trouble: TroubleType, title: string, story: string, share: { followers?: number; haters?: number; money?: number }, loss: string): GameEvent => ({
  id, category: "stat", trouble, title, cast: "The whole internet", expression: "Shocked", sticky: true, story,
  choices: [ch("Wait it out", `After a few days people move on, and your Heat drops by 40. ${loss}`, { change: { heat: -40 }, share })],
});

const MELTDOWNS: GameEvent[] = [
  meltdown("meltdown-ratio", "Outrage", "Everyone is angry at you", "Your Heat hit 100. The arguments about you are the biggest story on Flaunt today, and people you've never met are joining in.", { haters: 0.2 }, "Haters rise about 20%."),
  meltdown("meltdown-cancelled", "Outrage", "You've been cancelled", "Your Heat hit 100. People are telling each other to unfollow you, and every post you make gets angry replies.", { followers: -0.12 }, "Followers fall about 12%."),
  meltdown("meltdown-pixel-jail", "Legal", "A night at the police station", "Your Heat hit 100. The police want to talk about the complaints against you. You spend a night at the station and have to pay for a lawyer.", { money: -0.25 }, "Money falls about 25%."),
  meltdown("meltdown-frozen", "Legal", "Your account is frozen", "Your Heat hit 100. Flaunt has locked your account while it looks into the complaints about you. You can't post until that's over, and people lose interest.", { followers: -0.1 }, "Followers fall about 10%."),
  meltdown("meltdown-superfans", "Obsession", "A fan got into your account", "Your Heat hit 100. A fan who knows far too much about you guessed your password. They post as you all weekend before you get the account back.", { followers: -0.15 }, "Followers fall about 15%."),
  meltdown("meltdown-clone", "Obsession", "Someone is pretending to be you", "Your Heat hit 100. A fan has made an account with your name and your photos, and many of your followers think it's the real one.", { followers: -0.1 }, "Followers fall about 10%."),
  meltdown("meltdown-nap", "Burnout", "You fell asleep live", "Your Heat hit 100. You were so exhausted that you fell asleep during a livestream and didn't wake up for eleven hours. Most people stopped watching.", { followers: -0.12 }, "Followers fall about 12%."),
  meltdown("meltdown-breakdown", "Burnout", "You lost your temper live", "Your Heat hit 100. You're worn out, and you shouted at your viewers on a livestream about nothing much. The clips are everywhere.", { haters: 0.15 }, "Haters rise about 15%."),
];

// ── Scheduled (SD 9.6, year 1) ───────────────────────────────

const SCHEDULED_EVENTS: GameEvent[] = [
  {
    id: "new-year", category: "scheduled", title: "A new year", cast: "New year posts all over the feed", expression: "Happy",
    story: "It's a new year and everyone is posting their plans. Your followers would like to hear yours, or see how last year went.",
    choices: [
      ch("Post your plans", "You write down what you want to do this year. People wish you luck and a few new ones follow you.", { size: { fans: 1 } }),
      ch("Share last year's highlights", "You post your best moments. New people enjoy them and follow you, and haters bring up the bad ones.", { size: { fans: 2, haters: 1 } }),
    ],
  },
  {
    id: "spring-fashion-week", category: "scheduled", title: "Spring Fashion Week", cast: "Fashion people outside a show", expression: "Delighted", niche: "Fashion",
    story: "It's Spring Fashion Week. You don't have an invitation, but all the photographers and fashion creators are here. How do you get noticed?",
    choices: [
      ch("Pose outside", "Photographers take your picture and post it. People like your outfit and follow you.", { size: { fans: 2 } }),
      ch("Walk in a show", "A producer is missing a model and asks you to fill in. Walk the runway is open in Action → Special.", { opensSpecial: "runway-walk" }),
      ch("Sneak into a show", "You film the first few outfits before security walks you out. A huge number of people follow you, but the organisers have your name.", { change: heat(10, "Legal"), size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: "Security catches you at the door and posts the video as a warning. You get haters, and some fans are embarrassed for you.", change: heat(14, "Legal"), size: { fans: -1, haters: 2 } } } }),
      ch("Insult the outfits", "You say what you really think of every outfit. Many people follow you for it, and the designers and their fans are angry.", { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "halloween", category: "scheduled", title: "Halloween", cast: "The whole feed in costume", expression: "Smug",
    story: "It's Halloween and everyone is posting costumes. Your followers are waiting to see yours.",
    choices: [
      ch("Join a charity parade", "You dress up and walk with children from the local hospital. People are touched by the photos and follow you.", { change: { heat: -3 }, size: { fans: 2 }, requires: ["Beloved", "Relatable"] }),
      ch("Wear a clever costume", "You go as a phone with a low battery. People get the joke and a few follow you.", { size: { fans: 1 } }),
      ch("Wear an offensive costume", "You knew it would upset people, and it does. Some follow you for the shock, but many more are angry.", { change: heat(10, "Outrage"), size: { fans: 2, haters: 3 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "mega-sale", category: "scheduled", title: "Mega Sale Day", cast: "Sale adverts all over the feed", expression: "Shocked",
    story: "It's the biggest shopping day of the year, and everyone is posting what they bought. You could spend $40 and join in, or tell people not to buy so much.",
    choices: [
      ch("Post what you bought", "You spend $40 and show everything on camera. Lots of people watch these videos today, and many follow you.", { change: { money: -40 }, size: { fans: 2 } }),
      ch("Post what to avoid", "You list things that aren't worth the money. Some people thank you and follow. Others say you're spoiling their fun.", { size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "gift-season", category: "scheduled", title: "Gift season", cast: "A courier with a pile of presents", expression: "Delighted",
    story: "It's gift season, and your fans have sent you cards and presents. One fan even painted a portrait of you. They'd love to see you open them.",
    choices: [
      ch("Thank everyone on camera", "You open every one and read out the names. Fans feel seen, and new people follow you.", { size: { fans: 2 } }),
      ch("Regift them on camera", "You pass the gifts on to people who need them. Some viewers like that and follow you, others think you're ungrateful.", { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: "You give away the portrait, and the fan who painted it is watching. They're heartbroken, and people call you heartless.", size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "new-years-eve", category: "scheduled", title: "New Year's Eve", cast: "A countdown to midnight", expression: "Happy",
    story: "It's the last night of the year. You could count down to midnight live with your fans, or have a quiet night.",
    choices: [
      ch("Host a countdown", "Your fans see in the new year with you, and lots of new ones join. You get to bed very late.", { change: heat(3, "Burnout"), size: { fans: 2 } }),
      ch("Go to bed early", "You sleep through midnight and wake up rested.", { change: { heat: -6 } }),
    ],
  },
];


// ── Big money, big risk (Milestone 5, decided Dec 14: event money depends on the event) ──
const BIG_MONEY: GameEvent[] = [
  {
    id: "the-family-offer", category: "chance", mood: "trouble", trouble: "Legal", title: "$10,000 from strangers", cast: "Two men in very nice suits", expression: "Shocked", minTier: "Rising", repeat: "once",
    story: "Two men in expensive suits sit down at your table. \"Our family likes your work. Here's $10,000. One day we may ask you for a favour.\" They don't say what.",
    choices: [
      ch("Take the money", "You have $10,000 more. It isn't the kind of money you'd want to explain to the police. They'll be back for that favour.", { change: { money: 10_000, heat: 12, trouble: "Legal" }, flag: "owes:family", followUp: "family-favour", followUpDays: 14 }),
      ch("Decline politely", "They smile, thank you for your time and leave. They don't seem angry.", {}),
    ],
  },
  {
    id: "family-favour", category: "stat", trouble: "Legal", title: "The favour they asked for", cast: "The same two suits, less friendly", expression: "Upset",
    story: "The two men who gave you $10,000 are back for their favour. \"Tell people to eat at our cousin's restaurant. Or give the money back: $15,000.\"",
    choices: [
      ch("Promote the restaurant", "People go and find it empty, but still making a lot of money. They think you're helping to hide something, and the police are interested too.", { change: { heat: 20, trouble: "Legal" }, size: { haters: 2 } }),
      ch("Repay the money", "You give them $15,000. You don't owe them anything now.", { change: { money: -15_000 } }),
    ],
  },
  {
    id: "mystery-brand", category: "chance", mood: "opportunity", title: "A brand with no name", cast: "A brand rep who won't name the brand", expression: "Smug", minTier: "Rising", repeat: "season",
    story: "A brand rep offers you a deal but won't say who it's for or how much it pays. It could be $100 or it could be $50,000. There's no website and the contract is one line.",
    choices: [
      ch("Sign the contract", "The money arrives the same day. You still don't know who paid you, and that could get you into trouble.", { moneyRange: [100, 50_000], change: { heat: 8, trouble: "Legal" } }),
      ch("Ask who it's for", "They end the call. You don't get the deal.", {}),
    ],
  },
  {
    id: "double-or-nothing", category: "chance", mood: "trouble", trouble: "Legal", title: "A coin flip for $10,000", cast: "A sponsor with a coin", expression: "Shocked", minTier: "Influencer", repeat: "season",
    story: "A sponsor wants to flip a coin on your livestream. If you win, they pay you up to $10,000. If you lose, you pay them up to the same. It's basically gambling.",
    choices: [
      ch("Flip the coin", "Everyone watches the coin land, and you settle the money on the spot. A few people follow you, and some ask if this is even legal.", { moneyRange: [-10_000, 10_000], change: { heat: 6, trouble: "Legal" }, size: { fans: 1 } }),
      ch("Walk away", "Your money is safe. Some viewers wanted to see it and call you boring.", { size: { haters: 1 } }),
    ],
  },
  {
    id: "coin-launch", category: "chance", mood: "trouble", trouble: "Legal", title: "A coin with your face on it", cast: "Yin and Yang, the cats from the mystery van", expression: "Smug", minTier: "Rising", bands: ["Controversial", "Infamous"], repeat: "season",
    story: "Yin, one of the cats who run the mystery van, wants to sell a digital coin with your face on it. You could make $20,000 or lose $5,000. Yang, the other cat, says your fans will get hurt.",
    choices: [
      ch("Launch the coin", "The coin goes on sale and the price jumps around until it stops trading. Whatever you made or lost, some buyers lost money, and they blame you.", { moneyRange: [-5_000, 20_000], change: { heat: 12, trouble: "Legal" }, size: { haters: 2 } }),
      ch("Listen to Yang", "You say no. Yin is annoyed, but your fans keep their money and so do you.", {}),
    ],
  },
];

export const EVENT_LIBRARY: GameEvent[] = [...BIG_MONEY, ...OPPORTUNITY, ...TROUBLE, ...STORIES, ...STAT, ...MELTDOWNS, ...SCHEDULED_EVENTS];

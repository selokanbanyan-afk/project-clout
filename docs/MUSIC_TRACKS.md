# Music tracks: draft brief (ADR-068 step 2)

Status: **Tracks 1–6 generated (Dec 21, 2026; 103 credits), audited and in the game.** Track 7 not made.

## Audit results (ffmpeg EBU R128 + numpy, before → after `scripts/audio/prepare_music.py`)

| Track | Tempo found | Loudness | True peak | Loop (s, bars) | Raw file's problem |
|---|---|---|---|---|---|
| title | 100 ✓ | −14.2 → −18.5 LUFS | +0.1 → −4.0 dB | 19.281–86.478 (28) | quiet 19 s intro, hard stop |
| studio-day | 88 ✓ | −14.2 → −18.3 | +0.3 → −3.2 | 1.473–105.109 (38) | fades out from 113 s |
| studio-night | 75 (brief 76) | −14.2 → −18.3 | +0.2 → −3.6 | 4.958–104.170 (31) | fades out; weakest seam (1 s cross-fade) |
| town | 109 (brief 108) | −14.2 → −18.4 | +0.4 → −3.3 | 2.331–81.598 (36) | hard stop + 2 s silence |
| event | 92 ✓ | −14.3 → −18.4 | +1.9 → −1.8 | 4.378–56.555 (20) | clipping (155 samples over full scale) |
| celebration | – | −12.9 → −16.6 | −0.5 → −4.1 | one-shot, 4.9 s | silent tail trimmed |

The loops are baked into the files (a short cross-fade into the audio just before the loop start), so the
seam matches the continuous audio to −23 to −38 dB whatever offset a browser's MP3 decoder adds. Not
checked by a machine: the keys, and whether each track *sounds* right; that's the lead's ear.

**Raw files:** Creative Claw keeps the originals (`cdn.creativeclaw.co`, the generation history). To
re-make the game files after changing a loop point or level, download them into a folder as
`<track>.mp3` and run `python3 scripts/audio/prepare_music.py <folder> public/audio/music`.

## One sound for the whole game

Clout Tycoon looks like a Y2K web browser (Netspace Smooth, glossy themes, pixel art). The music should
feel like the same world: **glossy early-2000s electronic pop with small chiptune accents** (square-wave
arpeggios that echo the pixel art and the game's synthesised sound effects). Warm, optimistic, a little
cheeky; never aggressive. All tracks are instrumental.

The sound effects (config/audioConfig.ts) are built on **C major** notes, so the music stays in keys that
share them (C, G, F major; A, D minor) and the two never clash.

## The list

| # | Track | Plays when | Length | Model | Credits |
|---|-------|-----------|--------|-------|---------|
| 1 | `title` | Title screen (and Settings over it) | ~90 s loop | Lyria 4 | 20 |
| 2 | `studio-day` | The Studio in the Morning, Afternoon and Evening slots, and every panel over it (Action, Flaunt, Style, Team, Home…) | ~2 min loop | Lyria 4 | 20 |
| 3 | `studio-night` | The Night slot, moderation, the Van | ~2 min loop | Lyria 4 | 20 |
| 4 | `town` | The Map and the shops (daytime) | ~90 s loop | Lyria 4 | 20 |
| 5 | `event` | Event cards and hangout scenes | ~60 s loop | Lyria 4 | 20 |
| 6 | `celebration` | A tier or follower milestone (one-shot sting, then the previous track comes back) | ~6 s | ElevenLabs Music | ~3 |
| 7 | *optional* `cold-open-club` | The cold open's club night, until the music cuts (card 4) | ~60 s loop | Lyria 4 | 20 |

**Total: about 103 credits for 1–6 (about 123 with the optional 7). Balance: 706.**

Each track is one generation. If one misses, I report what's wrong and only make another take when you say so.

## How the music behaves (to build after the tracks are approved)

- **Cross-fades** of about 1.5 s when the context changes; a panel opening never restarts the music.
- **Quieter** (about a third) during mini-games (they have their own sounds), the end-of-day tally and
  cutscenes; **paused** when the tab is hidden.
- The **celebration** sting replaces the synthesised `fanfare` / `milestone` cues while music is on.
- Day → Night: the Studio cross-fades into `studio-night` when the Night slot begins.
- **Loading:** only `title` loads at start; the others load when first needed, so the first load
  isn't slower. Files go in `public/audio/music/`, compressed to about 1 MB per minute.
- **Settings › Sound** gets the Music slider (the setting is stored already).

## Audit after generating (agents + ffmpeg)

- Loudness of every track measured (EBU R128) and evened out to the same level (about −18 LUFS,
  peaks under −1 dB), so no track is suddenly louder than another.
- Loop seams checked: start and end trimmed to bar-aligned points with no click or gap.
- Each track listened to against its brief by you; I can only check numbers, not taste.

## Prompts

### 1 · title (Lyria 4, ~90 s, instrumental)
> Title-screen theme for a cheerful pixel-art life-sim about internet fame; a ninety-second loop-friendly bed.
> Glossy early-2000s electronic pop at 100 BPM in C major. Warm wide synth pads, a sparkling bell-like
> arpeggio, round sub bass, a soft four-on-the-floor kick with light shaker, and a small square-wave
> chiptune counter-melody. Start with pads and the bell arpeggio only; after eight bars bring in the kick and
> bass; a gentle lift at the midpoint with the chiptune motif; no big drop, no fade-out, keep a steady groove
> to the end so it repeats cleanly. Hopeful, dreamy, "the internet is waiting". Instrumental only, no vocals,
> no vocal chops, no risers or trailer hits.

### 2 · studio-day (Lyria 4, ~2 min, instrumental)
> Background bed for the player's home studio in a cozy life-sim, heard for long stretches under interface
> sounds; a two-minute loop-friendly track. Lo-fi bedroom pop with Y2K synths at 88 BPM in F major. Dusty
> Rhodes chords, muted round bass, soft boom-bap drums with brushed snare, light vinyl crackle, and now and
> then a short square-wave chiptune phrase. Stable groove from the first bar, no intro, no build, no final
> cadence; same harmony loop throughout with small variations. Relaxed, sunny, creative. Sparse mid-range,
> restrained upper mids, nothing that competes with short sound effects. Instrumental only, no vocals.

### 3 · studio-night (Lyria 4, ~2 min, instrumental)
> Late-night bed for the same home studio after dark, two-minute loop-friendly track. Mellow synthwave lo-fi
> at 76 BPM in A minor. Warm analog pads, a gently sidechained pulse, soft electric piano, a slow round bass,
> very soft kick and rim clicks, distant city hum. Steady from the first bar, no intro or ending, harmony
> stays calm. Sleepy, glowing screens, quiet city. Sparse, wide, low energy. Instrumental only, no vocals.

### 4 · town (Lyria 4, ~90 s, instrumental)
> Town-map and shopping music for a pixel-art life-sim, ninety-second loop-friendly track. Breezy
> early-2000s city pop with light funk at 108 BPM in G major. Clean muted guitar strums, bouncy slap-style
> bass, crisp light drums with hand claps, glossy electric piano, and a whistle-like synth lead hook with a
> small chiptune echo. Steady groove from the start, no long intro, no ending. Bright, curious,
> window-shopping on a sunny street. Instrumental only, no vocals.

### 5 · event (Lyria 4, ~60 s, instrumental)
> Underscore for a drama moment in a playful life-sim (a choice card is on screen), sixty-second
> loop-friendly bed. Quirky suspense at 92 BPM in D minor. Plucky pizzicato-like synth ostinato, ticking
> clock-like hi-hat, low pulsing bass, occasional bright glass stab, a small square-wave chiptune motif.
> Same tension throughout, no climax, no ending. Curious and a little dramatic, like a reality-show
> confession, never scary. Sparse mix. Instrumental only, no vocals.

### 6 · celebration (ElevenLabs Music v2.5, ~6 s, instrumental)
> Six-second celebration sting for reaching a new level of fame: a bright synth-brass fanfare in C major
> rising to a held major chord, a sparkle of bells and a square-wave chiptune flourish, a crisp clap on the
> resolve, then a clean ringing tail. Instrumental only, no vocals, no crowd.

### 7 · cold-open-club (optional; Lyria 4, ~60 s, instrumental)
> Diegetic club music heard inside a small nightclub in a pixel-art story scene, sixty-second loop.
> Early-2000s club house at 124 BPM in A minor, four-on-the-floor kick, offbeat open hi-hats, filtered
> synth chords, a rubbery bassline, slightly muffled as if heard across the room. Steady groove, no
> breakdown, no ending. Instrumental only, no vocals.

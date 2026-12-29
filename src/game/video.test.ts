import { describe, expect, it } from 'vitest';
import { CLIPS, clipFor, clipCaption, contentCaption, playerClipSeed, type ClipId } from '../data/videoClips';
import { LOCATIONS } from '../data/locations';
import { CAPTION_TONES } from '../data/actions';
import { captionFor } from '../data/captions';

const RIG_POSES = 'stand model sass wave peace selfie hold shrug strut cheer sit sitphone sithold sitread read clip tray wipeA wipeB behind runA runB curlA curlB bopA bopB relaxed pockets lean neck stretch crossed think hips power chin_up lapels finger_guns hair_flip flex selfie_left mirror_selfie phone vlog present unboxing fist_pump jump clap blow_kiss over_shoulder collar shades hat_tip heart_hands point double_peace salute sitwave sitrelaxed sitcrossed'.split(' ');
const RIG_FACES = 'calm happy smile hyped smug shocked sad angry wink pout silly asleep kiss bored neutral'.split(' ');

describe('v0.8 · videos in Flaunt', () => {
  it('every clip uses only the rig\'s poses and faces', () => {
    for (const clip of Object.values(CLIPS)) for (const b of clip.beats) {
      for (const p of [b.pose, b.partner ?? []].flat()) expect(RIG_POSES, `${clip.id} pose ${p}`).toContain(p);
      for (const f of [b.face ?? []].flat()) expect(RIG_FACES, `${clip.id} face ${f}`).toContain(f);
      expect(b.s, clip.id).toBeGreaterThan(0);
    }
  });

  it('every caption reads cleanly at every place and tone', () => {
    for (const clip of Object.values(CLIPS)) for (const l of LOCATIONS) for (const t of CAPTION_TONES) {
      const line = clipCaption(clip, l.id, t.id);
      expect(line, `${clip.id} ${l.id}`).not.toMatch(/[{}]|at at |the the /);
    }
  });

  it('the action decides first, then the place and the niche; the same post always plays the same clip', () => {
    const pick = (actionId: string, at: string, niche = 'Fashion', kind = 'video') => clipFor({ kind, actionId, niche, at, seed: 'x' }).id;
    const byAction: Record<string, ClipId> = { 'outfit-transition': 'outfit', 'workout-challenge': 'workout', 'taste-test': 'taste', 'prank-video': 'prank', 'game-clip': 'gaming', collab: 'collab', unboxing: 'unboxing' };
    for (const [a, clip] of Object.entries(byAction)) expect(pick(a, 'beach'), a).toBe(clip);
    expect(pick('livestream', 'home', 'Fashion', 'stream')).toBe('live');
    expect(pick('short-video', 'gym', 'Comedy')).toBe('workout');
    expect(pick('short-video', 'boutique', 'Fashion')).toMatch(/outfit|strut/);
    expect(clipFor({ kind: 'video', niche: 'Travel', at: 'cafe-terrace', seed: 'f-123' }).id).toBe('taste');
    const a = clipFor({ kind: 'video', niche: 'Fashion', at: 'home', seed: playerClipSeed(6, 1) });
    expect(clipFor({ kind: 'video', niche: 'Fashion', at: 'home', seed: playerClipSeed(6, 1) })).toBe(a);
  });

  it('a video post\'s caption follows its clip; a picture keeps its place caption', () => {
    const seed = playerClipSeed(3, 0);
    expect(contentCaption({ actionId: 'workout-challenge', video: true, niche: 'Sport', at: 'gym', seed }, 'neutral')).toBe('finally worked out at the gym');
    expect(contentCaption({ actionId: 'photo', video: false, niche: 'Fashion', at: 'beach', seed }, 'spicy')).toBe(captionFor('beach', 'spicy'));
  });
});

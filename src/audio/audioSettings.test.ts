import { beforeEach, describe, expect, it } from 'vitest';
import { AUDIO_DEFAULTS } from '../config/audioConfig';
import { getAudioSettings, resetAudioSettingsForTests, setAudioSettings, sfxAudible } from './audioSettings';

describe('audio settings', () => {
  beforeEach(() => resetAudioSettingsForTests());

  it('starts on the defaults', () => {
    expect(getAudioSettings()).toEqual(AUDIO_DEFAULTS);
  });

  it('keeps volumes between 0 and 1', () => {
    setAudioSettings({ sfx: 3, music: -1 });
    expect(getAudioSettings()).toMatchObject({ sfx: 1, music: 0 });
  });

  it('mute or zero volume silences the mini-games too', () => {
    expect(sfxAudible()).toBe(true);
    setAudioSettings({ muted: true });
    expect(sfxAudible()).toBe(false);
    setAudioSettings({ muted: false, sfx: 0 });
    expect(sfxAudible()).toBe(false);
  });
});

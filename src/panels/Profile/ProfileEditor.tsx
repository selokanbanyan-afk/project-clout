// ─────────────────────────────────────────────────────────────
// EDIT PROFILE: change the profile picture and the handle.
// Nothing changes until tx('Save', 'Simpan'). The profile picture is separate
// from the character: the character in the Studio stays as it is.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState, type ChangeEvent } from 'react';
import { capturePlayerPortrait } from '../../character/portrait';
import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { AVATAR_PRESETS } from '../../data/avatars';
import { PORTRAIT_FRAME, updateProfile } from '../../game/commands';
import { checkHandle } from '../../game/selectors';
import type { Avatar as AvatarValue } from '../../game/types';
import './ProfileEditor.css';
import { tx } from '../../text/language';

type ProfileEditorProps = {
  onDone: () => void;
};

export function ProfileEditor({ onDone }: ProfileEditorProps) {
  const state = useGameState();
  const { player } = state;
  const [handleInput, setHandleInput] = useState(player.handle);
  const [avatar, setAvatar] = useState<AvatarValue>(player.avatar);
  // A fresh still of the character as they look now. Picking tx('My character', 'Karakterku') (again) uses it, so the
  // profile picture catches up with a new haircut only when the player asks.
  const [fresh, setFresh] = useState<string | undefined>();
  useEffect(() => {
    let live = true;
    capturePlayerPortrait(state).then((src) => { if (live) setFresh(src); }).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const characterOption: AvatarValue = { kind: 'character', src: fresh, frame: PORTRAIT_FRAME };
  const { handle, error } = checkHandle(handleInput);

  // Read a chosen image file into the page (it stays in this browser tab; saving comes later)
  function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar({ kind: 'upload', src: String(reader.result) });
    reader.readAsDataURL(file);
  }

  function save() {
    if (error) return;
    updateProfile(handle, avatar);
    onDone();
  }

  const isSelected = (option: AvatarValue) =>
    option.kind === avatar.kind && (option.kind !== 'preset' || (avatar.kind === 'preset' && avatar.id === option.id));

  return (
    <>
      <div className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Profile picture', 'Foto profil')}</h3>
        <div className="row" style={{ gap: 'var(--space-4)' }}>
          <Avatar avatar={avatar} size={96} />
          <p className="muted small" style={{ flex: 1 }}>
            {tx('This changes your picture, not your character. New hair or outfit? Pick My character again to update it.', 'Ini mengubah fotonya, bukan karaktermu. Rambut atau outfit baru? Pilih Karakterku lagi untuk memperbaruinya.')}
          </p>
        </div>

        <div className="avatar-options">
          <button
            type="button"
            className={`avatar-option ${isSelected({ kind: 'character' }) ? 'is-active' : ''}`}
            onClick={() => fresh && setAvatar(characterOption)}
            title={tx('Your character as they look now', 'Karaktermu saat ini')}
          >
            <Avatar avatar={characterOption} size={48} />
            <span className="small">{tx('My character', 'Karakterku')}</span>
          </button>
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`avatar-option ${isSelected({ kind: 'preset', id: preset.id }) ? 'is-active' : ''}`}
              onClick={() => setAvatar({ kind: 'preset', id: preset.id })}
            >
              <Avatar avatar={{ kind: 'preset', id: preset.id }} size={48} />
              <span className="small">{tx('Preset', 'Pilihan')} {preset.label}</span>
            </button>
          ))}
          <label className={`avatar-option ${avatar.kind === 'upload' ? 'is-active' : ''}`}>
            {avatar.kind === 'upload' ? (
              <Avatar avatar={avatar} size={48} />
            ) : (
              <span className="avatar-option__upload">+</span>
            )}
            <span className="small">{tx('Upload…', 'Unggah…')}</span>
            <input type="file" accept="image/*" className="visually-hidden" onChange={onUpload} />
          </label>
        </div>
      </div>

      <div className="stack" style={{ gap: 'var(--space-2)' }}>
        <label htmlFor="handle-input" className="section-title">
          {tx('Handle', 'Handle')}
        </label>
        <input
          id="handle-input"
          className="text-input"
          value={handleInput}
          onChange={(event) => setHandleInput(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby="handle-help"
        />
        <span id="handle-help" className="small muted">
          {error ?? tx(`You'll show up as ${handle}`, `Kamu akan muncul sebagai ${handle}`)}
        </span>
      </div>

      <div className="row">
        <Button onClick={save} disabled={Boolean(error)}>
          {tx('Save', 'Simpan')}
        </Button>
        <Button variant="secondary" onClick={onDone}>
          {tx('Cancel', 'Batal')}
        </Button>
      </div>
    </>
  );
}

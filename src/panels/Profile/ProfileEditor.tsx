// ─────────────────────────────────────────────────────────────
// EDIT PROFILE: change the profile picture and the handle.
// Nothing changes until "Save". The profile picture is separate
// from the character: the character in the Studio stays as it is.
// ─────────────────────────────────────────────────────────────

import { useState, type ChangeEvent } from 'react';
import { useGameState } from '../../app/useGameState';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { AVATAR_PRESETS } from '../../data/avatars';
import { updateProfile } from '../../game/commands';
import { checkHandle } from '../../game/selectors';
import type { Avatar as AvatarValue } from '../../game/types';
import './ProfileEditor.css';

type ProfileEditorProps = {
  onDone: () => void;
};

export function ProfileEditor({ onDone }: ProfileEditorProps) {
  const { player } = useGameState();
  const [handleInput, setHandleInput] = useState(player.handle);
  const [avatar, setAvatar] = useState<AvatarValue>(player.avatar);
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
        <h3 className="section-title">Profile picture</h3>
        <div className="row" style={{ gap: 'var(--space-4)' }}>
          <Avatar avatar={avatar} size={96} />
          <p className="muted small" style={{ flex: 1 }}>
            Only your profile picture changes. Your character in the Studio keeps its look.
          </p>
        </div>

        <div className="avatar-options">
          <button
            type="button"
            className={`avatar-option ${isSelected({ kind: 'character' }) ? 'is-active' : ''}`}
            onClick={() => setAvatar({ kind: 'character' })}
          >
            <Avatar avatar={{ kind: 'character' }} size={48} />
            <span className="small">My character</span>
          </button>
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`avatar-option ${isSelected({ kind: 'preset', id: preset.id }) ? 'is-active' : ''}`}
              onClick={() => setAvatar({ kind: 'preset', id: preset.id })}
            >
              <Avatar avatar={{ kind: 'preset', id: preset.id }} size={48} />
              <span className="small">Preset {preset.label}</span>
            </button>
          ))}
          <label className={`avatar-option ${avatar.kind === 'upload' ? 'is-active' : ''}`}>
            {avatar.kind === 'upload' ? (
              <Avatar avatar={avatar} size={48} />
            ) : (
              <span className="avatar-option__upload">+</span>
            )}
            <span className="small">Upload…</span>
            <input type="file" accept="image/*" className="visually-hidden" onChange={onUpload} />
          </label>
        </div>
      </div>

      <div className="stack" style={{ gap: 'var(--space-2)' }}>
        <label htmlFor="handle-input" className="section-title">
          Handle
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
          {error ?? `Shown as ${handle}`}
        </span>
      </div>

      <div className="row">
        <Button onClick={save} disabled={Boolean(error)}>
          Save
        </Button>
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </>
  );
}

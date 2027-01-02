// The friendship with a pet as a bar: its level's name, and how far the next one is. `from` < `to`: it just grew.
import { PET_LEVELS } from '../config/petConfig';
import { PET_LEVEL_NAMES } from '../data/pets';
import { petLevel } from '../game/pets';
import { tx } from '../text/language';
import { Stat } from './Bits';
import '../flow/screens/HangoutScene.css';

export function PetBond({ from, to }: { from: number; to: number }) {
  const at = petLevel(to), next = PET_LEVELS[at + 1], up = at > petLevel(from);
  const share = next === undefined ? 100 : ((to - PET_LEVELS[at]) / (next - PET_LEVELS[at])) * 100;
  return (
    <div className={`hbond ${up ? 'is-up' : ''}`} title={next === undefined ? tx('Highest level', 'Level tertinggi') : `${PET_LEVEL_NAMES[at + 1]}: ${to}/${next}`}>
      {to > from && <Stat icon="bond" value={`+${to - from}`} label={tx('Friendship', 'Persahabatan')} tone="good" size="big" />}
      <span className="hbond__meter" role="meter" aria-label={tx('Friendship', 'Persahabatan')} aria-valuemin={0} aria-valuemax={next ?? to} aria-valuenow={to}><i style={{ width: `${share}%` }} /></span>
      <strong>{PET_LEVEL_NAMES[at]}{up && '!'}</strong>
    </div>
  );
}

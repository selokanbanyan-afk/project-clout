// MEGA SALE NOTE (Milestone 7): a one-line badge at the top of the
// stores that take part, on Winter 7 only.

import { tx } from '../../text/language';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { MEGA_SALE } from '../../config/economyConfig';
import { isMegaSale, type StoreKind } from '../../game/shopping';

export function SaleNote({ store }: { store: StoreKind }) {
  const state = useGameState();
  if (!isMegaSale(state) || !(MEGA_SALE.stores as readonly string[]).includes(store)) return null;
  return (
    <span className="small">
      <Chip tone="dark">Mega Sale</Chip> {Math.round(MEGA_SALE.discount * 100)}% {tx('off everything here, today only.', 'diskon untuk semuanya di sini, hari ini saja.')}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// PETS (ADR-122), a tab of Home. On top, the pet that lives with you:
// its name, your friendship, what it helps with and three ways to spend
// a slot together. Then your other pets, then the ones still to find:
// all of them come from the Yin and Yang Van, by box or by tokens.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { PetPic } from '../../character/PetPic';
import { LockOverlay, Stat } from '../../components/Bits';
import { Button } from '../../components/Button';
import { askConfirm } from '../../components/ConfirmDialog';
import { useFirstTime } from '../../components/FirstTime';
import { Icon } from '../../components/Icon';
import { Facts, ItemCard, ItemGrid } from '../../components/ItemCard';
import { Modal } from '../../components/Modal';
import { PetBond } from '../../components/PetBond';
import { PET_NAME_MAX } from '../../config/petConfig';
import type { HomeDef } from '../../data/homes';
import { PETS, PET_TEMPERS, PET_TIER_RULES, PET_WAYS, findPet, type PetDef, type PetWay } from '../../data/pets';
import { DEFAULT_OPTIONS, startAction } from '../../game/commands';
import { rehomePet } from '../../game/home';
import { bringHome, homePet, namePet, petAccount, petBlocked, petCare, petName } from '../../game/pets';
import { slotsLeft } from '../../game/selectors';
import { updateState } from '../../game/store';
import type { OwnedPet } from '../../game/types';
import { VAN_SWAP_COST } from '../../game/vanRules.js';
import { poolPet } from '../../data/vanItems';
import { tx } from '../../text/language';
import { term } from '../../text/terms';
import { formatMoney } from '../../utils/format';
import './PetsTab.css';

const tokensFor = (p: PetDef) => VAN_SWAP_COST[poolPet(p.id)?.rarity ?? 'Common'];

export function PetsTab({ home, onOpen }: { home: HomeDef; onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const [detail, setDetail] = useState<PetDef | null>(null);
  const main = homePet(state);
  useFirstTime(Boolean(main) && 'pets');
  const others = state.owned.pets.filter((p) => p !== main);
  const missing = PETS.filter((p) => !state.owned.pets.some((q) => q.species === p.id)).sort((a, b) => tokensFor(a) - tokensFor(b));
  const mine = detail && state.owned.pets.find((q) => q.species === detail.id);
  const van = () => onOpen({ id: 'map', store: 'van' });

  return (
    <div className="pets">
      {main ? <MainPet pet={main} onOpen={onOpen} /> : (
        <div className="pet-none">
          <Icon name="paw" size={32} />
          <p>{state.owned.pets.length
            ? tx('This home has no room for a pet. Yours is safe at daycare until you move to a bigger home.', 'Rumah ini tidak punya tempat untuk peliharaan. Peliharaanmu aman di penitipan sampai kamu pindah ke rumah yang lebih besar.')
            : tx('You have no pet yet. Find one in the Yin and Yang Van: open boxes, or choose one and pay with tokens.', 'Kamu belum punya peliharaan. Cari di Van Yin dan Yang: buka kotak, atau pilih sendiri dan bayar dengan token.')}</p>
          {home.petSlots === 0 && !state.owned.pets.length && <p className="small muted">{tx('This home has no room for a pet. Your next home does.', 'Rumah ini tidak punya tempat untuk peliharaan. Rumahmu berikutnya punya.')}</p>}
          <Button variant="secondary" onClick={state.owned.pets.length ? () => onOpen({ id: 'map', store: 'realestate' }) : van}>{state.owned.pets.length ? tx('See homes', 'Lihat rumah') : tx('Go to the Van', 'Ke Van')}</Button>
        </div>
      )}

      {others.length > 0 && (
        <>
          <h3 className="section-title">{tx('Your other pets', 'Peliharaanmu yang lain')}</h3>
          <ItemGrid>
            {others.map((p) => {
              const def = findPet(p.species)!, here = state.owned.pets.indexOf(p) < home.petSlots;
              return (
                <ItemCard key={p.species} name={petName(state, p.species)} state="owned" priceLabel={here ? tx('At home', 'Di rumah') : tx('Daycare', 'Penitipan')}
                  picture={<PetPic {...p} />} onOpen={() => setDetail(def)}>
                  <span className="small muted">{PET_TEMPERS[def.temper].name}</span>
                </ItemCard>
              );
            })}
          </ItemGrid>
        </>
      )}

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 className="section-title">{tx('Still to find', 'Belum ketemu')}</h3>
        <Stat icon="star" value={state.van.tokens} label={tx('Tokens', 'Token')} />
      </div>
      <p className="small muted">{tx('Every pet comes from the Yin and Yang Van, at night. Boxes are random. With tokens, you choose.', 'Semua peliharaan didapat dari Van Yin dan Yang, yang buka di malam hari. Isi kotaknya acak. Kalau pakai token, kamu bisa pilih sendiri.')}</p>
      <ItemGrid>
        {missing.map((p) => (
          <ItemCard key={p.id} name={p.name} priceLabel={`${tokensFor(p).toLocaleString('en-US')} ${tx('tokens', 'token')}`} state="locked" why={tx('In the Van', 'Ada di Van')} picture={<PetPic species={p.id} />} onOpen={() => setDetail(p)}>
            <span className="small muted">{PET_TEMPERS[p.temper].name}</span>
          </ItemCard>
        ))}
      </ItemGrid>

      {detail && (
        <Modal title={mine ? petName(state, detail.id) : detail.name} onClose={() => setDetail(null)}>
          <div className="detail-pic"><PetPic {...(mine ?? { species: detail.id })} /></div>
          <Facts rows={[
            [tx('Personality', 'Sifat'), `${PET_TEMPERS[detail.temper].name}. ${PET_TEMPERS[detail.temper].line}`],
            [tx('Helps with', 'Membantu'), PET_TEMPERS[detail.temper].perk],
            [tx('Food', 'Makanan'), `${formatMoney(detail.weeklyFood)}${tx('/week', '/minggu')}`],
            [tx('Rarity', 'Kelangkaan'), term(PET_TIER_RULES[detail.tier].label)],
            ...(mine ? [] : [[tx('In the Van', 'Di Van'), tx(`A box, or ${tokensFor(detail)} tokens`, `Dari kotak, atau ${tokensFor(detail)} token`)] as [string, string]]),
          ]} />
          {mine ? (
            <div className="sheet-actions">
              <Button variant="secondary" onClick={() => { const name = petName(state, detail.id); setDetail(null); askConfirm({
                title: tx(`Give ${name} away?`, `Carikan ${name} rumah baru?`),
                body: tx(`${name} moves to another family, and you stop paying for food. You would have to find this pet in the Van again.`, `${name} pindah ke keluarga lain, dan kamu tidak membayar makanannya lagi. Kamu harus menemukannya lagi di Van.`),
                confirm: tx('Give away', 'Serahkan'), keep: tx('Keep', 'Jangan'), onConfirm: () => rehomePet(detail.id),
              }); }}>{tx('Give away', 'Serahkan')}</Button>
              {home.petSlots > 0 && mine !== main && <Button onClick={() => { updateState((s) => bringHome(s, detail.id)); setDetail(null); }}>{tx('Make main pet', 'Jadikan yang utama')}</Button>}
            </div>
          ) : <Button variant="secondary" onClick={van}>{tx('Go to the Van', 'Ke Van')}</Button>}
        </Modal>
      )}
    </div>
  );
}

/** The pet that lives with you. */
function MainPet({ pet, onOpen }: { pet: OwnedPet; onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const [naming, setNaming] = useState<string | null>(null);
  const def = findPet(pet.species)!, temper = PET_TEMPERS[def.temper], care = petCare(state, pet.species), name = petName(state, pet.species);
  const why = petBlocked(state) ?? (slotsLeft(state) < 1 ? tx('No slots left', 'Slot habis') : null);
  const account = petAccount(state, pet.species);
  const save = () => { if (naming !== null) updateState((s) => namePet(s, pet.species, naming)); setNaming(null); };
  return (
    <section className="pet-main" data-tut="pet.main">
      <div className="pet-main__pic"><PetPic {...pet} /></div>
      <div className="pet-main__who">
        {naming === null ? (
          <button type="button" className="pet-main__name" onClick={() => setNaming(care.name ?? '')} title={tx('Change the name', 'Ganti nama')}><strong>{name}</strong><span className="small">{tx('Rename', 'Ganti nama')}</span></button>
        ) : (
          <form className="row" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <input className="text-input" value={naming} autoFocus maxLength={PET_NAME_MAX} placeholder={def.name} aria-label={tx('Name', 'Nama')} onChange={(e) => setNaming(e.target.value)} />
            <Button onClick={save}>{tx('Save', 'Simpan')}</Button>
          </form>
        )}
        <span className="small"><Icon name={temper.icon} size={16} /> <b>{temper.name}</b> · {temper.line}</span>
        {account && <span className="small muted"><Icon name="paw" size={16} /> {account.handle} · {account.followers.toLocaleString('en-US')} {tx('followers', 'followers')}</span>}
        <PetBond from={care.bond} to={care.bond} />
        <span className="small pet-main__perk" data-tut="pet.perk"><Icon name="star" size={16} /> {temper.perk}</span>
      </div>
      <div className="pet-ways lockable" data-tut="pet.ways">
        {(Object.keys(PET_WAYS) as PetWay[]).map((way) => {
          const loves = temper.loves === way && care.knows?.loves, hates = temper.hates === way && care.knows?.hates;
          return (
            <button key={way} type="button" className="pet-way" disabled={Boolean(why)} onClick={() => { onOpen(null); startAction(`pet-${way}`, 'auto', DEFAULT_OPTIONS); }}>
              <Icon name={PET_WAYS[way].icon} size={32} />
              <span>{PET_WAYS[way].name}</span>
              {loves && <span className="pet-way__mark is-good" title={tx('Loves this', 'Suka ini')}><Icon name="heart" size={16} /></span>}
              {hates && <span className="pet-way__mark" title={tx('Doesn\'t like this', 'Tidak suka ini')}><Icon name="hater" size={16} /></span>}
            </button>
          );
        })}
        {why && <LockOverlay compact why={why} />}
      </div>
      <p className="small muted pet-main__note"><Icon name="slot" size={16} /> {tx('Takes 1 slot and lowers your Burnout. Each pet has a favorite.', 'Memakai 1 slot dan menurunkan Burnout. Tiap peliharaan punya kesukaan.')}</p>
    </section>
  );
}

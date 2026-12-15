// PETS (SD 7.5). Pets unlock on Summer 1; at most two at home; extras
// wait at Pet daycare. Food is a weekly cost (placeholder amounts).
// Where shop pets are bought is OPEN (SD 11.4). SAFE TO EXPERIMENT.

export type PetDef = {
  id: string;
  name: string;
  character: string;
  weeklyFood: number;
  /** From which home tier the pet can live there. */
  fromHome: number;
};

export const PETS: PetDef[] = [
  { id: 'hamster', name: 'Hamster', character: 'The cheap starter pet; small, steady growth', weeklyFood: 5, fromHome: 1 },
  { id: 'cat', name: 'Cat', character: 'Boosts photos; prone to random viral moments', weeklyFood: 15, fromHome: 3 },
  { id: 'dog', name: 'Dog', character: 'Boosts videos; unlocks outdoor content', weeklyFood: 20, fromHome: 4 },
  { id: 'parrot', name: 'Parrot', character: 'Boosts engagement; might start a catchphrase trend', weeklyFood: 10, fromHome: 5 },
  { id: 'exotic', name: 'Exotic (fox, axolotl)', character: 'A big boost, with Legal trouble attached', weeklyFood: 40, fromHome: 7 },
];

export function findPet(id: string): PetDef | undefined {
  return PETS.find((p) => p.id === id);
}

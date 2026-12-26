// ─────────────────────────────────────────────────────────────
// TOPIC ART (v0.9): the gaming topics as tiny game screens, one per
// genre, so a card shows what kind of game it is. SAFE TO EDIT: every
// picture is 20 letters wide and 15 rows tall, and each letter is a
// colour from its `colors`. A topic without one shows its emoji
// (actionIcons.ts, TOPIC_PICTURE).
// ─────────────────────────────────────────────────────────────

/** `side` is the letter a wide card continues with, left and right (else each row's own ends). */
export type TopicArt = { side?: string; colors: Record<string, string>; rows: string[] };

export const TOPIC_ART: Record<string, TopicArt> = {
  // A farm: the house, its smoke, a sun, rows of crops.
  Cozy: {
    colors: { b: '#8fd8f0', y: '#ffe07a', w: '#ffffff', r: '#d8574c', R: '#a83c3a', c: '#fff0d0', d: '#8a5230', l: '#ffd35c', g: '#7cc852', G: '#4f9c3c', s: '#8a5a38', o: '#ff9a3c' },
    rows: [
      'bbbbbbbbbbbbbbbbbbbb', 'bbbyybbbbbbwwbbbbbbb', 'bbyyyybbbbbbwwbbbbbb', 'bbyyyybbbbbbbbwbbbbb', 'bbbyybbbbbrbbdbbbbbb',
      'bbbbbbbbbrrrrdbbbbbb', 'bbbbbbbbrrrrrrrbbbbb', 'bbbGGbbrrrrrrrrrbbGG', 'bbGGGGRRRRRRRRRRRGGG', 'gGGGGggcccccccccgGGG',
      'ggGGggGclldddllcgggg', 'ggggggGclldddllcgggg', 'ssossossccdddccssoss', 'gGggGggGgggggGggGggG', 'ssossossossossossoss',
    ],
  },
  // A ghost at the end of a dark hall, a torch on the floor.
  Horror: {
    colors: { k: '#0d0a1c', p: '#1e1738', P: '#33265c', w: '#eef4ff', s: '#a9b8e0', e: '#0d0a1c', r: '#ff3d4f', m: '#c81e36' },
    rows: [
      'PkkkkkkkkkkkkkkkkkkP', 'pPkkkkkkwwwwkkkkkkPp', 'ppPkkkkwwwwwwkkkkPpp', 'pppkkkwwwwwwwwkkkppp', 'pppkkkweewweewkkkppp',
      'pppkkkwerwwerwkkkppp', 'pppkwkweewweewkwkppp', 'pppkwwwwwwwwwwwwkppp', 'pppkkwwwwmmwwwwkkppp', 'pppkkkwwmmmmwwkkkppp',
      'pppkkkwwmmmmwskkkppp', 'pppkkkwwwmmwwskkkppp', 'ppPkkkwwwwwwsskkkPpp', 'pPkkkkwswwswwskkkkPp', 'PkkkkkskkskkskkkkkkP',
    ],
  },
  // A controller snapped in two, sparks flying.
  'Rage game': {
    side: 'r',
    colors: { r: '#e23b3b', R: '#b02233', y: '#ffe04a', k: '#22202e', g: '#4a4a62', w: '#ffffff', c: '#5ad0ff', p: '#ff8fc0', G: '#8a8aa6' },
    rows: [
      'rrrRrrrrryyrrrrRrrrr', 'rRrrRrrrryrrrrRrrRrr', 'rrRrrrrryyyrrrrrRrrr', 'rrrrrrrrryyrrrrrrrrr', 'rrrkkkrrryrrrkkkkrrr',
      'rrkggggkrrrrkggggkrr', 'rkggwgggkrrkgggpggkr', 'kggwwwgggkrrkgcgygkr', 'kgggwgggkrrkggggpggk', 'kggggggGGkrrkgGGgggk',
      'kgggkkkGgkrkggGkkggk', 'kggkrrkkkrrrkkkrkggk', 'rkkrrryrrrrrryrrrkkr', 'rrrrRrrrryrrrrrRrrrr', 'RrrRrrrrrrrrrrrrrRrR',
    ],
  },
  // An old space game: two rows of invaders, a cannon, a shot.
  Retro: {
    side: 'k',
    colors: { k: '#0a0a1a', g: '#5cff7a', p: '#ff6ad5', c: '#5ce1ff', y: '#ffe04a', w: '#ffffff' },
    rows: [
      'kwwkkkkkkkkkkkkkkyyk', 'kkkkkkkkkkkkkkkkkkkk', 'kpkkpkkkpkkpkkkpkkpk', 'kkppkkkkkppkkkkkppkk', 'kppppkkkppppkkkppppk',
      'ppkkppkppkkppkppkkpp', 'ppppppkppppppkpppppp', 'pkkkkpkpkkkkpkpkkkkp', 'kkkkkkkkkkkkkkkkkkkk', 'kkkkkkkkkwkkkkkkkkkk',
      'kkcckkkkkwkkkkkcckkk', 'kcccckkkkkkkkkcccckk', 'kckkckkkkgkkkkckkckk', 'kkkkkkkkgggkkkkkkkkk', 'kkkkkkgggggggkkkkkkk',
    ],
  },
  // Looking down a sight: the ring, the cross, a practice target, bullets left.
  Shooter: {
    colors: { s: '#e8b56a', S: '#d09448', k: '#1c1a22', d: '#7a5a3c', r: '#e23b3b', w: '#ffffff', y: '#ffe88a' },
    rows: [
      'ssssssskkkkkksssssss', 'ssssskksskksskksssss', 'sssskkssskkssskkssss', 'sssskssswwwwssskssss', 'dsskssswrrrrwssskssd',
      'ddsksswrrwwrrwssksdd', 'ddkssswrwrrwrwssskdd', 'ddkkkkrrwrrwrrkkkkdd', 'ddkdsswrwrrwrwssdkdd', 'SSSkSSwrrwwrrwSSkSSS',
      'SSSkSSSwrrrrwSSSkSSS', 'SSSSkSSSwwwwSSSkSSyS', 'SSSSkkSSSkkSSSkkSSyS', 'SSSSSkkSSkkSSkkSSSyS', 'SSSSSSSkkkkkkSSSSSSS',
    ],
  },
  // A runner in mid-jump with the clock over them.
  Speedrun: {
    colors: { b: '#3a5cff', B: '#14205c', k: '#101430', g: '#6cff8a', w: '#ffffff', r: '#ff4a4a', s: '#ffc896', y: '#ffd83c', n: '#7a4a2a', N: '#58c84a' },
    rows: [
      'bbkkkkkkkkkkkkkkkkbb', 'bbkgkkgggkkggkgggkbb', 'bbkgkkgkgkkgkkgkgkbb', 'bbkgkkgggkggkkgggkbb', 'bbkkkkkkkkkkkkkkkkbb',
      'bbbbbbbbbbbbbbbbbbbb', 'bbbbbbbbbbrrrbbbbbbb', 'bwwwwbbbbbrrrrbbbybb', 'bbbbbbbbbbsssbbbyyyb', 'wwwwwwbbrrrrrrsbbybb',
      'bbbbbbbsbrrrbbbbbbbb', 'bbwwwwbbBBBBBBbbbbbb', 'bbbbbbkBBbbbBBkbbbbb', 'NNNNNNNNbbbbbbbNNNNN', 'nnnnnnnnbbbbbbbnnnnn',
    ],
  },
};

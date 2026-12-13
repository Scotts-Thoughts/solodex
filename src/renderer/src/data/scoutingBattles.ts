// Hand-curated story order of the battles the Stats tab scouts ("outspeed
// levels"). Auto-grouping by name merges first fights with their rematches
// (HGSS Round 1 Elite Four with the Round 2 teams, Brock with his Fighting Dojo
// rematch …) and sorting by max level then scrambles the order, so every game
// with trainer data lists its battles here explicitly.
//
// Each entry is one battle; several ids are the starter (or version) variants
// of the same fight, and the scout takes the fastest Pokémon across all of them.
// Optional rematches and post-game fights are left out, except the final boss
// of each game (Red in gen 2 / HGSS).
//
// Gen 4 trainer ids carry no location in the data; their rival/Cyrus slots
// were identified from pokeplatinum's generated/trainers.txt (id = line - 1),
// whose slot layout DP shares. Gen 5 locations come from the map packs where
// the router has them; the rest follow the story by level.

export interface ScoutingEntry {
  name: string
  ids: string[]
}

const e = (name: string, ...ids: string[]): ScoutingEntry => ({ name, ids })

const rbRival = (n: number, kind: 'RIVAL1' | 'RIVAL2') =>
  ['Squirtle', 'Bulbasaur', 'Charmander'].map(s => `${kind} ${s} ${n}`)

const GEN1_RB: ScoutingEntry[] = [
  e('Rival (Pallet Town)', ...rbRival(1, 'RIVAL1')),
  e('Rival (Route 22)', ...rbRival(2, 'RIVAL1')),
  e('Leader Brock', 'BROCK 1'),
  e('Rival (Cerulean City)', ...rbRival(3, 'RIVAL1')),
  e('Leader Misty', 'MISTY 1'),
  e('Rival (S.S. Anne)', ...rbRival(1, 'RIVAL2')),
  e('Leader Lt. Surge', 'LT.SURGE 1'),
  e('Leader Erika', 'ERIKA 1'),
  e('Giovanni (Rocket Hideout)', 'GIOVANNI 1'),
  e('Rival (Pokémon Tower)', ...rbRival(2, 'RIVAL2')),
  e('Leader Koga', 'KOGA 1'),
  e('Rival (Silph Co.)', ...rbRival(3, 'RIVAL2')),
  e('Giovanni (Silph Co.)', 'GIOVANNI 2'),
  e('Leader Sabrina', 'SABRINA 1'),
  e('Leader Blaine', 'BLAINE 1'),
  e('Leader Giovanni', 'GIOVANNI 3'),
  e('Rival (Route 22, final)', ...rbRival(4, 'RIVAL2')),
  e('Elite Four Lorelei', 'LORELEI 1'),
  e('Elite Four Bruno', 'BRUNO 1'),
  e('Elite Four Agatha', 'AGATHA 1'),
  e('Elite Four Lance', 'LANCE 1'),
  e('Champion (Rival)', 'RIVAL3 Squirtle', 'RIVAL3 Bulbasaur', 'RIVAL3 Charmander'),
]

const yEevee = (prefix: string) => ['Jolteon', 'Flareon', 'Vaporeon'].map(s => `${prefix} ${s}`)

const GEN1_Y: ScoutingEntry[] = [
  e('Rival (Pallet Town)', 'RIVAL1 1'),
  e('Rival (Route 22)', 'RIVAL1 2'),
  e('Leader Brock', 'BROCK 1'),
  e('Rival (Cerulean City)', 'RIVAL1 3'),
  e('Leader Misty', 'MISTY 1'),
  e('Rival (S.S. Anne)', 'RIVAL2 1'),
  e('Leader Lt. Surge', 'LT.SURGE 1'),
  e('Leader Erika', 'ERIKA 1'),
  e('Giovanni (Rocket Hideout)', 'GIOVANNI 1'),
  e('Rival (Pokémon Tower)', ...yEevee('RIVAL2 2')),
  e('Leader Koga', 'KOGA 1'),
  e('Rival (Silph Co.)', ...yEevee('RIVAL2 3')),
  e('Giovanni (Silph Co.)', 'GIOVANNI 2'),
  e('Leader Sabrina', 'SABRINA 1'),
  e('Leader Blaine', 'BLAINE 1'),
  e('Leader Giovanni', 'GIOVANNI 3'),
  e('Rival (Route 22, final)', ...yEevee('RIVAL2 4')),
  e('Elite Four Lorelei', 'LORELEI 1'),
  e('Elite Four Bruno', 'BRUNO 1'),
  e('Elite Four Agatha', 'AGATHA 1'),
  e('Elite Four Lance', 'LANCE 1'),
  e('Champion (Rival)', ...yEevee('RIVAL3')),
]

const gscRival = (from: number) => [from, from + 1, from + 2].map(n => `Rival1 ${n}`)

// Gold/Silver and Crystal share trainer ids. The Indigo Plateau rival rematch
// (Rival2 4-6) is optional and left out.
const GEN2_GSC: ScoutingEntry[] = [
  e('Rival (Cherrygrove City)', ...gscRival(1)),
  e('Leader Falkner', 'Falkner 1'),
  e('Leader Bugsy', 'Bugsy 1'),
  e('Rival (Azalea Town)', ...gscRival(4)),
  e('Leader Whitney', 'Whitney 1'),
  e('Rival (Burned Tower)', ...gscRival(7)),
  e('Leader Morty', 'Morty 1'),
  e('Leader Chuck', 'Chuck 1'),
  e('Leader Jasmine', 'Jasmine 1'),
  e('Leader Pryce', 'Pryce 1'),
  e('Rival (Goldenrod Underground)', ...gscRival(10)),
  e('Leader Clair', 'Clair 1'),
  e('Rival (Victory Road)', ...gscRival(13)),
  e('Elite Four Will', 'Will 1'),
  e('Elite Four Koga', 'Koga 1'),
  e('Elite Four Bruno', 'Bruno 1'),
  e('Elite Four Karen', 'Karen 1'),
  e('Champion Lance', 'Lance 1'),
  e('Leader Lt. Surge', 'Lt.Surge 1'),
  e('Leader Sabrina', 'Sabrina 1'),
  e('Leader Misty', 'Misty 1'),
  e('Leader Erika', 'Erika 1'),
  e('Leader Janine', 'Janine 1'),
  e('Rival (Mt. Moon)', 'Rival2 1', 'Rival2 2', 'Rival2 3'),
  e('Leader Brock', 'Brock 1'),
  e('Leader Blaine', 'Blaine 1'),
  e('Leader Blue', 'Blue 1'),
  e('Red', 'Red 1'),
]

// Round 1 League, Kanto, Round 2 League (the rematch teams), then Red. The
// Indigo Plateau rival rematch (489-491) and the Lv60 tag-battle teams
// (733-737) are optional and left out.
const HGSS: ScoutingEntry[] = [
  e('Rival (Cherrygrove City)', '265', '2', '3'),
  e('Leader Falkner', '20'),
  e('Leader Bugsy', '21'),
  e('Rival (Azalea Town)', '1', '266', '269'),
  e('Leader Whitney', '30'),
  e('Rival (Burned Tower)', '263', '267', '270'),
  e('Leader Morty', '31'),
  e('Leader Chuck', '34'),
  e('Leader Jasmine', '33'),
  e('Leader Pryce', '32'),
  e('Rival (Goldenrod Underground)', '288', '289', '271'),
  e('Leader Clair', '35'),
  e('Rival (Victory Road)', '264', '268', '272'),
  e('Elite Four Will (Round 1)', '245'),
  e('Elite Four Koga (Round 1)', '247'),
  e('Elite Four Bruno (Round 1)', '418'),
  e('Elite Four Karen (Round 1)', '246'),
  e('Champion Lance (Round 1)', '244'),
  e('Leader Lt. Surge', '255'),
  e('Leader Sabrina', '258'),
  e('Leader Misty', '254'),
  e('Leader Erika', '256'),
  e('Leader Janine', '257'),
  e('Rival (Mt. Moon)', '285', '286', '287'),
  e('Leader Brock', '253'),
  e('Leader Blaine', '259'),
  e('Leader Blue', '261'),
  e('Elite Four Will (Round 2)', '702'),
  e('Elite Four Koga (Round 2)', '703'),
  e('Elite Four Bruno (Round 2)', '704'),
  e('Elite Four Karen (Round 2)', '705'),
  e('Champion Lance (Round 2)', '701'),
  e('Red', '260'),
]

// Ruby and Sapphire are one table: the rival is Brendan or May depending on the
// player, and the team boss is Maxie (Ruby) or Archie (Sapphire).
const rsRival = (...n: number[]) => n.map(String)

const GEN3_RS: ScoutingEntry[] = [
  e('Rival (Route 103)', ...rsRival(520, 523, 526, 529, 532, 535)),
  e('Leader Roxanne', '265'),
  e('Leader Brawly', '266'),
  e('Rival (Route 110)', ...rsRival(521, 524, 527, 530, 533, 536)),
  e('Wally (Mauville City)', '656'),
  e('Leader Wattson', '267'),
  e('Maxie / Archie (Mt. Chimney)', '602', '35'),
  e('Leader Flannery', '268'),
  e('Leader Norman', '269'),
  e('Rival (Route 119)', ...rsRival(522, 525, 528, 531, 534, 537)),
  e('Leader Winona', '270'),
  e('Rival (Lilycove City)', ...rsRival(661, 662, 663, 664, 665, 666)),
  e('Leader Tate & Liza', '271'),
  e('Maxie / Archie (final)', '601', '34'),
  e('Leader Wallace', '272'),
  e('Wally (Victory Road)', '519'),
  e('Elite Four Sidney', '261'),
  e('Elite Four Phoebe', '262'),
  e('Elite Four Glacia', '263'),
  e('Elite Four Drake', '264'),
  e('Champion Steven', '335'),
]

const GEN3_E: ScoutingEntry[] = [
  e('Rival (Route 103)', ...rsRival(520, 523, 526, 529, 532, 535)),
  e('Leader Roxanne', '265'),
  e('Rival (Rustboro City)', ...rsRival(592, 593, 599, 600, 768, 769)),
  e('Leader Brawly', '266'),
  e('Rival (Route 110)', ...rsRival(521, 524, 527, 530, 533, 536)),
  e('Wally (Mauville City)', '656'),
  e('Leader Wattson', '267'),
  e('Maxie (Mt. Chimney)', '602'),
  e('Leader Flannery', '268'),
  e('Leader Norman', '269'),
  e('Rival (Route 119)', ...rsRival(522, 525, 528, 531, 534, 537)),
  e('Leader Winona', '270'),
  e('Rival (Lilycove City)', ...rsRival(661, 662, 663, 664, 665, 666)),
  e('Maxie (Magma Hideout)', '601'),
  e('Leader Tate & Liza', '271'),
  e('Maxie & Tabitha (Space Center)', '734', '514'),
  e('Archie (Seafloor Cavern)', '34'),
  e('Leader Juan', '272'),
  e('Wally (Victory Road)', '519'),
  e('Elite Four Sidney', '261'),
  e('Elite Four Phoebe', '262'),
  e('Elite Four Glacia', '263'),
  e('Elite Four Drake', '264'),
  e('Champion Wallace', '335'),
]

const frlgRival = (from: number) => [from, from + 1, from + 2].map(String)

const GEN3_FRLG: ScoutingEntry[] = [
  e('Rival (Pallet Town)', ...frlgRival(326)),
  e('Rival (Route 22)', ...frlgRival(329)),
  e('Leader Brock', '414'),
  e('Rival (Cerulean City)', ...frlgRival(332)),
  e('Leader Misty', '415'),
  e('Rival (S.S. Anne)', ...frlgRival(426)),
  e('Leader Lt. Surge', '416'),
  e('Leader Erika', '417'),
  e('Giovanni (Rocket Hideout)', '348'),
  e('Rival (Pokémon Tower)', ...frlgRival(429)),
  e('Leader Koga', '418'),
  e('Rival (Silph Co.)', ...frlgRival(432)),
  e('Giovanni (Silph Co.)', '349'),
  e('Leader Sabrina', '420'),
  e('Leader Blaine', '419'),
  e('Leader Giovanni', '350'),
  e('Rival (Route 22, final)', ...frlgRival(435)),
  e('Elite Four Lorelei', '410'),
  e('Elite Four Bruno', '411'),
  e('Elite Four Agatha', '412'),
  e('Elite Four Lance', '413'),
  e('Champion (Rival)', ...frlgRival(438)),
]

const barry = (from: number) => [from, from + 1, from + 2].map(String)

const GEN4_DP: ScoutingEntry[] = [
  e('Barry (Route 203)', ...barry(247)),
  e('Leader Roark', '246'),
  e('Leader Gardenia', '315'),
  e('Barry (Route 209)', ...barry(470)),
  e('Leader Maylene', '317'),
  e('Barry (Pastoria City)', ...barry(473)),
  e('Leader Crasher Wake', '316'),
  e('Leader Fantina', '318'),
  e('Barry (Canalave City)', ...barry(476)),
  e('Leader Byron', '250'),
  e('Leader Candice', '319'),
  e('Cyrus (Galactic HQ)', '403'),
  e('Cyrus (Spear Pillar)', '404'),
  e('Leader Volkner', '320'),
  e('Barry (Pokémon League)', ...barry(479)),
  e('Elite Four Aaron', '261'),
  e('Elite Four Bertha', '262'),
  e('Elite Four Flint', '263'),
  e('Elite Four Lucian', '264'),
  e('Champion Cynthia', '267'),
]

const GEN4_PT: ScoutingEntry[] = [
  e('Barry (Route 201)', ...barry(850)),
  e('Barry (Route 203)', ...barry(247)),
  e('Leader Roark', '246'),
  e('Leader Gardenia', '315'),
  e('Leader Fantina', '318'),
  e('Barry (Route 209)', ...barry(470)),
  e('Leader Maylene', '317'),
  e('Barry (Pastoria City)', ...barry(473)),
  e('Leader Crasher Wake', '316'),
  e('Cyrus (Celestic Town)', '913'),
  e('Barry (Canalave City)', ...barry(476)),
  e('Leader Byron', '250'),
  e('Leader Candice', '319'),
  e('Cyrus (Galactic HQ)', '403'),
  e('Cyrus (Distortion World)', '404'),
  e('Leader Volkner', '320'),
  e('Barry (Pokémon League)', ...barry(479)),
  e('Elite Four Aaron', '261'),
  e('Elite Four Bertha', '262'),
  e('Elite Four Flint', '263'),
  e('Elite Four Lucian', '264'),
  e('Champion Cynthia', '267'),
]

const tri = (from: number) => [from, from + 1, from + 2].map(String)

const GEN5_BW: ScoutingEntry[] = [
  e('Cheren (Nuvema Town)', ...tri(53)),
  e('Bianca (Nuvema Town)', ...tri(59)),
  e('N (Accumula Town)', '64'),
  e('Bianca (Route 2)', ...tri(498)),
  e("Cheren (Trainers' School)", ...tri(287)),
  e('Chili / Cilan / Cress', '11', '12', '13'),
  e('Cheren (Lv14)', ...tri(56)),
  e('N (Nacrene City)', '65'),
  e('Leader Lenora', '21'),
  e('Bianca (Lv20)', ...tri(507)),
  e('Leader Burgh', '22'),
  e('Cheren (Route 4)', ...tri(403)),
  e('N (Nimbasa City)', '89'),
  e('Leader Elesa', '23'),
  e('Cheren (Route 5)', ...tri(90)),
  e('Bianca (Lv28)', ...tri(491)),
  e('Leader Clay', '24'),
  e('N (Chargestone Cave)', '218'),
  e('Leader Skyla', '25'),
  e('Cheren (Lv35)', ...tri(539)),
  e('Leader Brycen', '131'),
  e('Bianca (Lv40)', ...tri(494)),
  e('Leader Drayden / Iris', '133', '132'),
  e('Cheren (Route 10)', ...tri(588)),
  e('Elite Four Shauntal', '228'),
  e('Elite Four Marshal', '229'),
  e('Elite Four Grimsley', '230'),
  e('Elite Four Caitlin', '231'),
  e('N (Throne Room)', '586', '587'),
  e('Ghetsis', '232'),
]

// Normal-mode ids (Challenge Mode duplicates live at 764+). Hugh's Lv33/41/43/50
// three-Pokémon teams are multi-battle partner teams and left out, as are the
// post-game rematches.
const GEN5_B2W2: ScoutingEntry[] = [
  e('Hugh (Aspertia City)', ...tri(161)),
  e('Hugh (Lv8)', ...tri(166)),
  e('Leader Cheren', '156'),
  e('Leader Roxie', '157'),
  e('Hugh (Lv20)', ...tri(588)),
  e('Leader Burgh', '154'),
  e('Leader Elesa', '153'),
  e('Leader Clay', '158'),
  e('Leader Skyla', '155'),
  e('Leader Drayden', '159'),
  e('Leader Marlon', '160'),
  e('Colress (Plasma Frigate)', '344'),
  e('Ghetsis (Giant Chasm)', '345'),
  e('Hugh (Victory Road)', ...tri(684)),
  e('Elite Four Shauntal', '38'),
  e('Elite Four Marshal', '39'),
  e('Elite Four Grimsley', '40'),
  e('Elite Four Caitlin', '41'),
  e('Champion Iris', '341'),
]

export const SCOUTING_ORDER: Record<string, ScoutingEntry[]> = {
  'Red and Blue': GEN1_RB,
  'Yellow': GEN1_Y,
  'Gold and Silver': GEN2_GSC,
  'Crystal': GEN2_GSC,
  'Ruby and Sapphire': GEN3_RS,
  'Emerald': GEN3_E,
  'FireRed and LeafGreen': GEN3_FRLG,
  'Diamond and Pearl': GEN4_DP,
  'Platinum': GEN4_PT,
  'HeartGold and SoulSilver': HGSS,
  'Black': GEN5_BW,
  'Black 2 and White 2': GEN5_B2W2,
}

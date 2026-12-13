import { getPokemonData } from '../data'
import type { PokemonData } from '../types/pokemon'
import { canonicalMoveKey } from './moveNameCanonical'

/** Every move a species can know in a game, by canonical key. */
function learnableKeys(data: PokemonData): Set<string> {
  const all = [
    ...data.level_up_learnset.map(([, m]) => m),
    ...data.tm_hm_learnset,
    ...data.tutor_learnset,
    ...data.egg_moves,
    ...data.transfer_learnset,
    ...(data.prior_evolution_learnset ?? []),
    ...(data.form_change_learnset ?? []),
    ...(data.zygarde_cube_learnset ?? []),
    ...(data.light_ball_egg_learnset ?? []),
  ]
  return new Set(all.map(canonicalMoveKey))
}

/** True if `to` is reached by evolving `from` (one or more steps). */
function evolvesInto(from: string, to: string, game: string, seen = new Set<string>()): boolean {
  if (seen.has(from)) return false
  seen.add(from)
  const data = getPokemonData(from, game)
  if (!data) return false
  for (const e of data.evolution_family) {
    if (e.method == null || e.species === from) continue
    if (e.species === to || evolvesInto(e.species, to, game, seen)) return true
  }
  return false
}

/**
 * The right-clicked move test set to keep when the selection moves from one
 * species to another. Within an evolution family a move stays while the new
 * species could still know it: it can learn the move itself, or it evolves from
 * the old species (moves carry over on evolution). Any other species change
 * clears the set.
 */
export function carryTestSet(moves: string[], from: string | null, to: string | null, game: string): string[] {
  if (moves.length === 0 || !from || !to || from === to) return from === to ? moves : []
  const toData = getPokemonData(to, game)
  const fromData = getPokemonData(from, game)
  if (!toData || !fromData) return []
  const sameFamily = toData.evolution_family.some(e => e.species === from) ||
    fromData.evolution_family.some(e => e.species === to)
  if (!sameFamily) return []
  if (evolvesInto(from, to, game)) return moves
  const keys = learnableKeys(toData)
  return moves.filter(m => keys.has(canonicalMoveKey(m)))
}

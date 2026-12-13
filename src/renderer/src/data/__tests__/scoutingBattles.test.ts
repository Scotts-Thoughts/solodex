import { describe, it, expect } from 'vitest'
import { SCOUTING_ORDER } from '../scoutingBattles'
import { loadTrainers, getTrainer, getScoutingBattles } from '..'

describe('SCOUTING_ORDER', () => {
  for (const [game, entries] of Object.entries(SCOUTING_ORDER)) {
    it(`${game}: every id is a trainer with a party`, async () => {
      await loadTrainers(game)
      const missing = entries.flatMap(e => e.ids.filter(id => !getTrainer(game, id)?.party.length).map(id => `${e.name}: ${id}`))
      expect(missing).toEqual([])
      expect(getScoutingBattles(game)).toHaveLength(entries.length)
    })
  }
})

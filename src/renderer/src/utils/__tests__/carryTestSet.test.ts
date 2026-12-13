import { describe, it, expect, beforeAll } from 'vitest'
import { loadGame } from '../../data'
import { carryTestSet } from '../carryTestSet'

const G = 'HeartGold and SoulSilver'

describe('carryTestSet', () => {
  beforeAll(async () => { await loadGame(G) })

  it('keeps moves learned as a pre-evolution on the evolution', () => {
    expect(carryTestSet(['Defense Curl', 'Odor Sleuth'], 'Phanpy', 'Donphan', G)).toEqual(['Defense Curl', 'Odor Sleuth'])
  })
  it('drops moves the pre-evolution cannot learn', () => {
    expect(carryTestSet(['Earthquake', 'Fury Attack'], 'Donphan', 'Phanpy', G)).toEqual(['Earthquake'])
  })
  it('clears the set outside the family', () => {
    expect(carryTestSet(['Earthquake'], 'Donphan', 'Pikachu', G)).toEqual([])
  })
})

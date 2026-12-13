import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import PokemonList, { type PokemonListHandle } from './components/PokemonList'
import PokemonDetail from './components/PokemonDetail'
import ComparisonView from './components/ComparisonView'
import TripleComparisonView from './components/TripleComparisonView'
import SelfComparisonView from './components/SelfComparisonView'
import GameToggle from './components/GameToggle'
import SpotlightSearch from './components/SpotlightSearch'
import TrainerList from './components/TrainerList'
import TrainerDetail from './components/TrainerDetail'
import TrainerSpeedList from './components/TrainerSpeedList'
import EVComparisonView from './components/EVComparisonView'
import MovedexView from './components/MovedexView'
import DamageView from './components/DamageView'
import StatsView from './components/StatsView'
import MoveSpotlightSearch from './components/MoveSpotlightSearch'
import TrainerSpotlightSearch from './components/TrainerSpotlightSearch'
import NaturesView from './components/NaturesView'
import RouteView from './components/RouteView'
import MiscView from './components/misc/MiscView'
import MapView, { type MapFocus } from './components/map/MapView'
import { useMapGames } from './map/pack'
import UpdateBanner from './components/UpdateBanner'
import { getAllPokemon, getGamesForPokemon, GAMES_WITH_TRAINERS, GAMES, GEN_GROUPS } from './data'
import { useDragResize } from './hooks/useDragResize'
import { carryTestSet } from './utils/carryTestSet'
import { setTransparentExport, setExportToFolder, setExportFolder } from './utils/exportSettings'
import { exportAllGraphicsForPokemon, exportVersusGraphics } from './utils/bulkExport'
import { UnobtainableMovesContext, type UnobtainableMovesState } from './contexts/UnobtainableMovesContext'
import BannedMovesModal from './components/BannedMovesModal'
import BulkCompareExportDialog from './components/BulkCompareExportDialog'
import VersusExportDialog, { type VersusExportRequest } from './components/VersusExportDialog'
import type { UserBans } from './data'
import { ShowMovepoolDiffContext } from './contexts/ShowMovepoolDiffContext'
import { ShowBulkContext } from './contexts/ShowBulkContext'
import { ShowWbstContext } from './contexts/ShowWbstContext'
import { ShowUbstContext } from './contexts/ShowUbstContext'
import { IncludeTypeEffInExportsContext } from './contexts/IncludeTypeEffInExportsContext'
import KeyboardShortcutsModal from './components/KeyboardShortcutsModal'
import IssueButton from './components/issues/IssueButton'
import { useIssuesUi } from './components/issues/useIssuesUi'
import { useKeybindings } from './hooks/useKeybindings'
import { matchesShortcut, formatKeyForDisplay } from './keybindings'
import { useGameData } from './data/useGameData'
import { resolveInitialSelection } from './utils/initialSelection'

// Derived from GEN_GROUPS — Cmd/Ctrl+1–9 cycles within a gen
const GEN_GAMES: Record<number, string[]> = Object.fromEntries(
  GEN_GROUPS.map((g, i) => [i + 1, g.games])
)

const IS_MAC = (process.platform as string) === 'darwin'
const VIEW_MODE_IDS = ['viewPokedex', 'viewEVs', 'viewTrainers', 'viewStats', 'viewDamage', 'viewMovedex', 'viewNatures', 'viewRoute', 'viewMap', 'viewMisc'] as const

type ViewMode = 'pokemon' | 'evs' | 'trainers' | 'stats' | 'damage' | 'movedex' | 'natures' | 'route' | 'map' | 'misc'

export default function App() {
  const [selected, setSelected]         = useState<string | null>(null)
  const [selectedGame, setSelectedGame] = useState('')
  const [spotlight, setSpotlight]       = useState(false)
  const [spotlightCompare, setSpotlightCompare] = useState(false)
  const [listOpen, setListOpen]         = useState(true)
  const [filteredNames, setFilteredNames] = useState<string[]>([])
  const [comparingWith, setComparingWith] = useState<string | null>(() => localStorage.getItem('comparingWith'))
  const [comparingThird, setComparingThird] = useState<string | null>(() => localStorage.getItem('comparingThird'))
  const [selfCompare, setSelfCompare] = useState(() => localStorage.getItem('selfCompare') === 'true')
  const [selfCompareRightGame, setSelfCompareRightGame] = useState<string | null>(null)
  const [viewMode, setViewMode]         = useState<ViewMode>('pokemon')
  // "Show on map" requests from other tabs, and the games that have a map pack
  const [mapFocus, setMapFocus]         = useState<MapFocus | null>(null)
  const mapGames                        = useMapGames()
  const [damageTrainerRequest, setDamageTrainerRequest] = useState<{ id: string; nonce: number } | null>(null)
  const [moveSpotlight, setMoveSpotlight] = useState(false)
  const [trainerSpotlight, setTrainerSpotlight] = useState(false)
  const [focusedMove, setFocusedMove]   = useState<string | null>(null)
  const [selectedTrainer, setSelectedTrainer] = useState<string | null>(null)
  // Right-clicked "test set" moves from the Pokedex movepool. Lifted here so the
  // selection survives tab switches and can seed the Damage tab's player moves.
  const [moveTestSet, setMoveTestSet]   = useState<string[]>([])
  const [listWidth, setListWidth]       = useState(() => {
    const saved = localStorage.getItem('listWidth')
    return saved ? Number(saved) : 288 // 288px = w-72
  })
  const listRef = useRef<PokemonListHandle>(null)
  const { bindings, overrides, setBinding, resetBinding, resetAll } = useKeybindings()
  const [showShortcutsModal, setShowShortcutsModal] = useState(false)
  const issuesUi = useIssuesUi({ selectedGame, selected, viewMode, selectedTrainer })
  const [crossOutBanned, setCrossOutBanned] = useState(false)
  const [crossOutPostgame, setCrossOutPostgame] = useState(false)
  const [crossOutConditional, setCrossOutConditional] = useState(false)
  const [userBans, setUserBans] = useState<UserBans>({ banned: [], conditional: [], byGame: {} })
  const [bannedMovesModalOpen, setBannedMovesModalOpen] = useState(false)
  // Species/game captured when the "export with comparisons" / "with custom
  // art" menu items fire; `custom` selects the custom-art dialog mode
  const [bulkComparePrompt, setBulkComparePrompt] = useState<{ species: string; game: string; custom?: boolean } | null>(null)
  // Pre-fill for the "Export versus graphics" dialog (null = closed)
  const [versusPrompt, setVersusPrompt] = useState<{ left: string | null; right: string | null; game: string } | null>(null)
  const [showMovepoolDiff, setShowMovepoolDiff] = useState(true)
  const [includeTypeEffInExports, setIncludeTypeEffInExports] = useState(true)
  const [showBulk, setShowBulk] = useState(false)
  const [showWbst, setShowWbst] = useState(false)
  const [showUbst, setShowUbst] = useState(false)

  useEffect(() => {
    return window.electronAPI.subscribeOpenShortcuts(() => setShowShortcutsModal(true))
  }, [])

  const selectedRef = useRef(selected)
  const selectedGameRef = useRef(selectedGame)
  useEffect(() => { selectedRef.current = selected }, [selected])
  useEffect(() => { selectedGameRef.current = selectedGame }, [selectedGame])
  const comparingWithRef = useRef<string | null>(null)
  useEffect(() => { comparingWithRef.current = selfCompare ? null : comparingWith }, [comparingWith, selfCompare])
  const bulkExportingRef = useRef(false)
  const bulkExportScaleRef = useRef(true)
  // Cross-out settings for the bulk export, read through a ref so runBulkExport stays stable
  const crossOutStateRef = useRef<UnobtainableMovesState | null>(null)

  // One IPC round trip for every persisted setting instead of thirteen; the
  // per-setting subscriptions below keep them live afterwards.
  useEffect(() => {
    window.electronAPI.getInitialSettings().then(s => {
      bulkExportScaleRef.current = s.bulkExport1080
      setTransparentExport(s.transparentExport)
      setExportToFolder(s.exportToFolder)
      setExportFolder(s.exportFolder)
      setCrossOutBanned(s.crossOutBanned)
      setCrossOutPostgame(s.crossOutPostgame)
      setCrossOutConditional(s.crossOutConditional)
      setUserBans(s.userBans)
      setShowMovepoolDiff(s.showMovepoolDiff)
      setIncludeTypeEffInExports(s.includeTypeEffInExports)
      setShowBulk(s.showBulk)
      setShowWbst(s.showWbst)
      setShowUbst(s.showUbst)
    })
    return window.electronAPI.subscribeBulkExport1080(v => { bulkExportScaleRef.current = v })
  }, [])

  const runBulkExport = useCallback(async (species: string, game: string, compareWith?: string[], customArtwork?: Record<string, string>) => {
    if (bulkExportingRef.current) return
    // Save into the configured export folder (Export menu → Export Folder…);
    // the browse dialog only appears when no folder has been set yet.
    let folder = await window.electronAPI.getExportFolder()
    if (!folder) folder = await window.electronAPI.selectExportFolder()
    if (!folder) return
    bulkExportingRef.current = true
    try {
      const result = await exportAllGraphicsForPokemon(species, game, folder, {
        scaleToCanvas: bulkExportScaleRef.current,
        compareWith,
        customArtwork,
        // Custom-art exports compare only the dialog's picks (which pre-seed
        // the evolution family, each with its own art) so no graphic falls
        // back to the standard artwork
        includeFamilyComparisons: !customArtwork,
        crossOut: crossOutStateRef.current ?? undefined,
      })
      if (result.failed.length > 0) {
        alert(`Saved ${result.saved} of ${result.total} graphics to ${folder}. ${result.failed.length} failed.`)
      } else {
        alert(`Saved ${result.saved} graphics to ${folder}.`)
      }
    } catch (err) {
      console.error('[Solodex] bulk export failed:', err)
      alert('Bulk export failed. See console for details.')
    } finally {
      bulkExportingRef.current = false
    }
  }, [])

  const runVersusExport = useCallback(async ({ left, right, game, graphics, leftArt, rightArt }: VersusExportRequest) => {
    if (bulkExportingRef.current) return
    let folder = await window.electronAPI.getExportFolder()
    if (!folder) folder = await window.electronAPI.selectExportFolder()
    if (!folder) return
    bulkExportingRef.current = true
    try {
      const result = await exportVersusGraphics(left, right, game, folder, {
        scaleToCanvas: bulkExportScaleRef.current,
        graphics,
        leftArt,
        rightArt,
      })
      if (result.failed.length > 0) {
        alert(`Saved ${result.saved} of ${result.total} graphics to ${folder}. ${result.failed.length} failed.`)
      } else {
        alert(`Saved ${result.saved} graphics to ${folder}.`)
      }
    } catch (err) {
      console.error('[Solodex] versus export failed:', err)
      alert('Versus export failed. See console for details.')
    } finally {
      bulkExportingRef.current = false
    }
  }, [])

  // "Export versus graphics": opens pre-filled with the current comparison
  // (or just the selected Pokemon) in the current game
  useEffect(() => {
    return window.electronAPI.subscribeVersusExport(() => {
      if (bulkExportingRef.current) return
      setVersusPrompt({
        left: selectedRef.current,
        right: comparingWithRef.current,
        game: selectedGameRef.current || GAMES[GAMES.length - 1],
      })
    })
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeBulkExport(() => {
      const species = selectedRef.current
      const game = selectedGameRef.current
      if (!species || !game) {
        alert('Select a Pokemon and game before using Export all graphics.')
        return
      }
      void runBulkExport(species, game)
    })
  }, [runBulkExport])

  // "With comparisons" variant: prompt for extra species first, then export
  useEffect(() => {
    return window.electronAPI.subscribeBulkExportCompare(() => {
      if (bulkExportingRef.current) return
      const species = selectedRef.current
      const game = selectedGameRef.current
      if (!species || !game) {
        alert('Select a Pokemon and game before using Export all graphics.')
        return
      }
      setBulkComparePrompt({ species, game })
    })
  }, [])

  // "With custom art" variant: same dialog in custom-art mode (a PNG per Pokemon)
  useEffect(() => {
    return window.electronAPI.subscribeBulkExportCustom(() => {
      if (bulkExportingRef.current) return
      const species = selectedRef.current
      const game = selectedGameRef.current
      if (!species || !game) {
        alert('Select a Pokemon and game before using Export all graphics.')
        return
      }
      setBulkComparePrompt({ species, game, custom: true })
    })
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeTransparentExport(setTransparentExport)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeExportToFolder(setExportToFolder)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeExportFolder(setExportFolder)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeCrossOutBanned(setCrossOutBanned)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeCrossOutPostgame(setCrossOutPostgame)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeCrossOutConditional(setCrossOutConditional)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeUserBans(setUserBans)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeOpenBannedMovesModal(() => setBannedMovesModalOpen(true))
  }, [])

  const handleUserBansChange = useCallback((next: UserBans) => {
    setUserBans(next)
    window.electronAPI.setUserBans(next)
  }, [])

  const unobtainableState = useMemo(() => ({
    crossOutBanned,
    crossOutPostgame,
    crossOutConditional,
    userBans,
  }), [crossOutBanned, crossOutPostgame, crossOutConditional, userBans])
  crossOutStateRef.current = unobtainableState

  useEffect(() => {
    return window.electronAPI.subscribeShowMovepoolDiff(setShowMovepoolDiff)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeIncludeTypeEffInExports(setIncludeTypeEffInExports)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeShowBulk(setShowBulk)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeShowWbst(setShowWbst)
  }, [])

  useEffect(() => {
    return window.electronAPI.subscribeShowUbst(setShowUbst)
  }, [])

  // Bug #5 fix: persist listWidth via onDragEnd callback instead of side effect in state updater
  const { onDragStart } = useDragResize({
    width: listWidth,
    setWidth: setListWidth,
    minWidth: listRef.current?.getMinWidth() ?? 180,
    onDragEnd: (w) => localStorage.setItem('listWidth', String(w)),
  })

  // Restore last-viewed Pokemon on load, falling back to first in list
  // (main.tsx resolved the same selection to load its game before rendering)
  useEffect(() => {
    const initial = resolveInitialSelection()
    if (initial) setSelected(initial.species)
  }, [])

  // When species changes: persist selection and keep current game if available
  useEffect(() => {
    if (!selected) return
    localStorage.setItem('lastSelected', selected)
    const available = getGamesForPokemon(selected)
    setSelectedGame(prev => available.includes(prev) ? prev : (available[0] ?? ''))
  }, [selected])

  // When the species changes, keep the right-clicked move test set only within
  // an evolution family, dropping moves the new species could no longer know
  // (Defense Curl picked on Phanpy stays on Donphan). (Game changes
  // intentionally keep it, so switching to the Damage tab — which may force a
  // different game — doesn't wipe the selection.)
  const testSetSpeciesRef = useRef(selected)
  useEffect(() => {
    const from = testSetSpeciesRef.current
    testSetSpeciesRef.current = selected
    if (from === selected) return
    setMoveTestSet(prev => carryTestSet(prev, from, selected, selectedGame))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  // Clear compare modes when navigating to a different species via normal selection
  const clearCompareOnSelect = useCallback((name: string) => {
    setSelected(name)
    setSelfCompare(false)
    setComparingWith(null)
    setComparingThird(null)
    localStorage.setItem('selfCompare', 'false')
    localStorage.removeItem('comparingWith')
    localStorage.removeItem('comparingThird')
  }, [])

  const availableGames = selected ? getGamesForPokemon(selected) : []
  const trainerGameAvailable = GAMES_WITH_TRAINERS.includes(selectedGame)

  // Per-game tables load on demand (see data/index.ts): hold a view on a
  // placeholder until the selected game's tables it needs have arrived.
  const needsTrainers = viewMode === 'trainers' || viewMode === 'damage' || viewMode === 'route' || viewMode === 'stats'
  const dataReady = useGameData(selectedGame, { trainers: needsTrainers, encounters: viewMode === 'evs' })
  const needsGameData = viewMode !== 'natures' && viewMode !== 'misc'
  const gameLoading = needsGameData && !!selectedGame && !dataReady

  // The damage calculator mounts on first visit and then stays mounted (hidden)
  // so its edits survive tab switches; it is not built at startup.
  const [damageVisited, setDamageVisited] = useState(false)
  if (viewMode === 'damage' && !damageVisited) setDamageVisited(true)
  // The Stats tab does the same, so its level / IV / EV / nature inputs survive.
  const [statsVisited, setStatsVisited] = useState(false)
  if (viewMode === 'stats' && !statsVisited) setStatsVisited(true)

  const gamesForToggle =
    (viewMode === 'trainers' || viewMode === 'damage') ? GAMES_WITH_TRAINERS
    : viewMode === 'route' ? availableGames.filter(g => GAMES_WITH_TRAINERS.includes(g))
    : viewMode === 'map' ? mapGames ?? []
    : (viewMode === 'evs' || viewMode === 'movedex' || viewMode === 'natures' || viewMode === 'stats') ? [...GAMES]
    : availableGames

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    setViewMode(mode)
    if (mode !== 'movedex') setFocusedMove(null)
    if (mode === 'trainers') {
      setSelectedTrainer(null)
      setSelectedGame(g => GAMES_WITH_TRAINERS.includes(g) ? g : GAMES_WITH_TRAINERS[GAMES_WITH_TRAINERS.length - 1])
    } else if (mode === 'damage') {
      setSelectedGame(g => GAMES_WITH_TRAINERS.includes(g) ? g : GAMES_WITH_TRAINERS[GAMES_WITH_TRAINERS.length - 1])
    } else if (mode === 'route') {
      setSelectedGame(g => {
        if (selected) {
          const avail = getGamesForPokemon(selected).filter(x => GAMES_WITH_TRAINERS.includes(x))
          if (avail.includes(g)) return g
          return avail[0] ?? (GAMES_WITH_TRAINERS.includes(g) ? g : GAMES_WITH_TRAINERS[GAMES_WITH_TRAINERS.length - 1])
        }
        return GAMES_WITH_TRAINERS.includes(g) ? g : GAMES_WITH_TRAINERS[GAMES_WITH_TRAINERS.length - 1]
      })
    } else if (mode === 'evs' || mode === 'movedex' || mode === 'natures' || mode === 'stats') {
      setSelectedGame(g => GAMES.includes(g) ? g : GAMES[0])
    } else if (mode === 'map' && mapGames?.length) {
      setSelectedGame(g => mapGames.includes(g) ? g : mapGames[mapGames.length - 1])
    }
  }, [selected, mapGames])

  const showOnMap = useCallback((game: string, focus: { kind: 'trainer'; id: string } | { kind: 'species'; species: string }) => {
    setSelectedGame(game)
    setMapFocus({ ...focus, nonce: Date.now() })
    setViewMode('map')
  }, [])

  // The map's cards open things in the other tabs (same game)
  const mapOpenTrainer = useCallback((id: string) => {
    setSelectedTrainer(id)
    setViewMode('trainers')
  }, [])
  const mapOpenDamage = useCallback((id: string) => {
    setSelectedTrainer(id)
    setDamageTrainerRequest({ id, nonce: Date.now() })
    setViewMode('damage')
  }, [])
  const mapOpenPokemon = useCallback((species: string) => {
    setSelected(species)
    setSelfCompare(false)
    setComparingWith(null)
    setComparingThird(null)
    setViewMode('pokemon')
  }, [])

  const handleCompare = useCallback((rightClickedName: string) => {
    setComparingWith(rightClickedName)
    setSelfCompare(false)
    localStorage.setItem('comparingWith', rightClickedName)
    localStorage.setItem('selfCompare', 'false')
  }, [])

  const handleExitCompare = useCallback(() => {
    setComparingWith(null)
    setComparingThird(null)
    localStorage.removeItem('comparingWith')
    localStorage.removeItem('comparingThird')
  }, [])

  const handleTripleCompare = useCallback((thirdName: string) => {
    setComparingThird(thirdName)
    localStorage.setItem('comparingThird', thirdName)
  }, [])

  const handleSelfCompare = useCallback((name?: string) => {
    if (name) setSelected(name)
    setSelfCompare(true)
    setSelfCompareRightGame(null)
    setComparingWith(null)
    localStorage.setItem('selfCompare', 'true')
    localStorage.removeItem('comparingWith')
  }, [])

  const handleExitSelfCompare = useCallback(() => {
    setSelfCompare(false)
    setSelfCompareRightGame(null)
    localStorage.setItem('selfCompare', 'false')
  }, [])

  const handleCompareGames = useCallback((rightClickedGame: string) => {
    setSelfCompare(true)
    setSelfCompareRightGame(rightClickedGame)
    setComparingWith(null)
    localStorage.setItem('selfCompare', 'true')
    localStorage.removeItem('comparingWith')
  }, [])

  // Consolidated keyboard handler using configurable keybindings
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't process shortcuts while the shortcuts modal, export dialog or issue reporter is open
      if (showShortcutsModal || bulkComparePrompt || versusPrompt || issuesUi.anyOpen) return

      const inInput = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement

      // View mode shortcuts
      if (!inInput) {
        const viewModes = [
          { binding: bindings.viewPokedex, mode: 'pokemon' as const },
          { binding: bindings.viewEVs, mode: 'evs' as const },
          { binding: bindings.viewTrainers, mode: 'trainers' as const },
          { binding: bindings.viewStats, mode: 'stats' as const },
          { binding: bindings.viewDamage, mode: 'damage' as const },
          { binding: bindings.viewMovedex, mode: 'movedex' as const },
          { binding: bindings.viewNatures, mode: 'natures' as const },
          { binding: bindings.viewRoute, mode: 'route' as const },
          { binding: bindings.viewMap, mode: 'map' as const },
          { binding: bindings.viewMisc, mode: 'misc' as const },
        ]
        for (const { binding, mode } of viewModes) {
          if (matchesShortcut(e, binding)) {
            e.preventDefault()
            handleViewModeChange(mode)
            return
          }
        }
      }

      // Trainer spotlight (works from anywhere)
      if (matchesShortcut(e, bindings.trainerSpotlight)) {
        e.preventDefault()
        setTrainerSpotlight(true)
        return
      }

      // Move spotlight (works from anywhere)
      if (matchesShortcut(e, bindings.moveSpotlight)) {
        e.preventDefault()
        setMoveSpotlight(true)
        return
      }

      // Report an issue (works from anywhere)
      if (matchesShortcut(e, bindings.reportIssue)) {
        e.preventDefault()
        issuesUi.openReporter('shortcut')
        return
      }

      // Compare spotlight
      if (matchesShortcut(e, bindings.spotlightCompare) && !inInput && selected && viewMode === 'pokemon') {
        e.preventDefault()
        setSpotlightCompare(true)
        setSpotlight(true)
        return
      }

      // Cmd/Ctrl+1–9: cycle through available games in that generation (not rebindable)
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && !inInput) {
        const gen = Number(e.key)
        if (!isNaN(gen) && gen >= 1 && gen <= 9 && selected) {
          e.preventDefault()
          const available = getGamesForPokemon(selected)
          const genAvailable = GEN_GAMES[gen]?.filter(g => available.includes(g)) ?? []
          if (genAvailable.length === 0) return
          setSelectedGame(prev => {
            const idx = genAvailable.indexOf(prev)
            return genAvailable[(idx + 1) % genAvailable.length]
          })
          return
        }
      }

      if (inInput) return

      // Exit comparison
      if (matchesShortcut(e, bindings.exitCompare)) {
        if (comparingWith) { handleExitCompare(); return }
        if (selfCompare) { handleExitSelfCompare(); return }
      }

      // Navigation and spotlight search
      if (matchesShortcut(e, bindings.hideList)) {
        e.preventDefault()
        setListOpen(false)
      } else if (matchesShortcut(e, bindings.showList)) {
        e.preventDefault()
        setListOpen(true)
      } else if (matchesShortcut(e, bindings.navigateUp) || matchesShortcut(e, bindings.navigateDown)) {
        e.preventDefault()
        const isUp = matchesShortcut(e, bindings.navigateUp)
        const list = filteredNames.length > 0 ? filteredNames : getAllPokemon().map(p => p.name)
        const idx = list.indexOf(selected ?? '')
        if (idx === -1) return
        const nextIdx = isUp ? idx - 1 : idx + 1
        if (nextIdx >= 0 && nextIdx < list.length) clearCompareOnSelect(list[nextIdx])
      } else if (matchesShortcut(e, bindings.spotlightSearch) && viewMode !== 'movedex') {
        e.preventDefault()
        setSpotlight(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selected, filteredNames, viewMode, clearCompareOnSelect, comparingWith, selfCompare, handleExitCompare, handleExitSelfCompare, handleViewModeChange, bindings, showShortcutsModal, bulkComparePrompt, versusPrompt, issuesUi.anyOpen, issuesUi.openReporter])

  const handleSpotlightSelect = (name: string) => {
    if (spotlightCompare && selected) {
      handleCompare(name)
    } else {
      clearCompareOnSelect(name)
    }
    setSpotlight(false)
    setSpotlightCompare(false)
  }

  const handleTrainerSpotlightSelect = useCallback((trainerId: string, game: string) => {
    setViewMode('trainers')
    setSelectedGame(game)
    setSelectedTrainer(trainerId)
    setTrainerSpotlight(false)
  }, [])

  const handleMoveSpotlightSelect = useCallback((moveName: string) => {
    setFocusedMove(moveName)
    setViewMode('movedex')
    setSelectedGame(g => GAMES.includes(g) ? g : GAMES[0])
    setMoveSpotlight(false)
  }, [])

  return (
    <ShowMovepoolDiffContext.Provider value={showMovepoolDiff}>
    <ShowBulkContext.Provider value={showBulk}>
    <ShowWbstContext.Provider value={showWbst}>
    <ShowUbstContext.Provider value={showUbst}>
    <IncludeTypeEffInExportsContext.Provider value={includeTypeEffInExports}>
    <UnobtainableMovesContext.Provider value={unobtainableState}>
    <div
      className="flex flex-col h-full bg-gray-900 text-white"
      style={{ paddingTop: IS_MAC ? '28px' : '0' }}
    >
      {/* Header: view tabs (Pokedex / EVs / Trainers / …) centered on top, game toggle centered beneath */}
      {(selected || viewMode === 'evs' || viewMode === 'trainers' || viewMode === 'damage' || viewMode === 'movedex' || viewMode === 'natures' || viewMode === 'route' || viewMode === 'map' || viewMode === 'misc') && (
        <div className="flex flex-col border-b border-gray-700">
          <div className="relative flex items-center justify-center py-2">
            {/*
              Tab color scheme follows Pokemon game release order:
              Pokedex  → Red    (bg-red-600,   #dc2626) — Pokemon Red
              EVs      → Green  (bg-green-600, #16a34a) — Pokemon Green
              Trainers → Blue   (bg-blue-600,  #2563eb) — Pokemon Blue
              Damage   → Yellow (bg-yellow-500,#eab308) — Pokemon Yellow
              Movedex  → Gold   (bg-amber-500, #f59e0b) — Pokemon Gold
              Natures  → Silver (bg-slate-400, #94a3b8) — Pokemon Silver
              Route    → Crystal Blue (#29B6F6)        — Pokemon Crystal
              Map      → Emerald (bg-emerald-600, #059669) — Pokemon Emerald

              Search popovers use the color of their associated tab:
              SpotlightSearch (Pokedex)         → icon text-red-500,   highlight #dc2626
              TrainerSpotlightSearch (Trainers) → icon text-blue-400,  highlight #2563eb
              MoveSpotlightSearch (Movedex)     → icon text-amber-500, highlight #d97706
            */}
            <div className="inline-flex rounded overflow-hidden border border-gray-700 bg-gray-800">
              {(['pokemon', 'evs', 'trainers', 'stats', 'damage', 'movedex', 'natures', 'route', 'map', 'misc'] as const).map((mode, index) => {
                const label = mode === 'pokemon' ? 'Pokedex' : mode === 'evs' ? 'EVs' : mode === 'trainers' ? 'Trainers' : mode === 'stats' ? 'Stats' : mode === 'damage' ? 'Damage' : mode === 'movedex' ? 'Movedex' : mode === 'natures' ? 'Natures' : mode === 'route' ? 'Route' : mode === 'map' ? 'Map' : 'Misc'
                const fKey = formatKeyForDisplay(bindings[VIEW_MODE_IDS[index]])
                const isActive = viewMode === mode
                const disabled = false
                return (
                  <button
                    key={mode}
                    onClick={() => !disabled && handleViewModeChange(mode)}
                    disabled={disabled}
                    className={[
                      'w-24 py-1.5 text-xs font-bold transition-colors focus:outline-none text-center',
                      disabled
                        ? 'text-gray-600 cursor-not-allowed'
                        : isActive
                          ? mode === 'pokemon'
                            ? 'bg-red-600 text-white'
                            : mode === 'evs'
                              ? 'bg-green-600 text-white'
                              : mode === 'trainers'
                                ? 'bg-blue-600 text-white'
                                : mode === 'stats'
                                  ? 'bg-teal-500 text-white'
                                  : mode === 'damage'
                                    ? 'bg-yellow-500 text-white'
                                    : mode === 'movedex'
                                      ? 'bg-amber-500 text-white'
                                      : mode === 'natures'
                                        ? 'bg-slate-400 text-gray-900'
                                        : mode === 'route'
                                          ? 'bg-[#29B6F6] text-white'
                                          : mode === 'map'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-violet-600 text-white'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    ].join(' ')}
                    title={disabled ? 'No trainer data for this game' : label}
                  >
                    {label}{fKey && <span className={`font-normal ${isActive ? (mode === 'natures' ? 'text-gray-900/60' : 'text-white/60') : 'text-gray-500'}`}> [{fKey}]</span>}
                  </button>
                )
              })}
            </div>
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <IssueButton onClick={() => issuesUi.openReporter('button')} shortcut={bindings.reportIssue} />
            </div>
          </div>
          {viewMode !== 'natures' && viewMode !== 'misc' && (
            <GameToggle
              games={gamesForToggle}
              selected={selectedGame}
              perGame={viewMode === 'pokemon' || viewMode === 'trainers' || viewMode === 'damage' || viewMode === 'route' || viewMode === 'stats' || viewMode === 'map'}
              onChange={(g) => {
                setSelectedGame(g)
                if (viewMode === 'trainers') setSelectedTrainer(null)
              }}
              onCompareGames={viewMode === 'pokemon' && selected ? handleCompareGames : undefined}
              onExitCompare={comparingWith ? handleExitCompare : selfCompare ? handleExitSelfCompare : undefined}
            />
          )}
        </div>
      )}

      {/* Main content row */}
      <div className="flex flex-1 overflow-hidden">
        {gameLoading && viewMode !== 'pokemon' ? (
          <div className="flex-1 flex items-center justify-center text-gray-600">Loading {selectedGame}…</div>
        ) : viewMode === 'misc' ? (
          <div className="flex-1 overflow-hidden">
            <MiscView />
          </div>
        ) : viewMode === 'map' ? (
          <div className="flex-1 overflow-hidden">
            {mapGames === null ? null : mapGames.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-600 text-sm">No map packs installed (run npm run build:maps)</div>
            ) : (
              <MapView
                game={mapGames.includes(selectedGame) ? selectedGame : mapGames[mapGames.length - 1]}
                focus={mapFocus}
                onOpenTrainer={mapOpenTrainer}
                onOpenDamage={mapOpenDamage}
                onOpenPokemon={mapOpenPokemon}
              />
            )}
          </div>
        ) : viewMode === 'route' ? (
          <div className="flex-1 overflow-hidden">
            <RouteView
              selectedGame={selectedGame}
              runnerSpecies={selected}
              onChangeRunner={() => setSpotlight(true)}
              availableGames={gamesForToggle}
              onChangeGame={setSelectedGame}
            />
          </div>
        ) : viewMode === 'stats' || viewMode === 'damage' ? (
          // Rendered separately below — kept mounted across tab switches so
          // the user's inputs survive navigating away and back.
          null
        ) : viewMode === 'evs' ? (
          <div className="flex-1 overflow-hidden">
            <EVComparisonView
              selectedGame={selectedGame}
              onSelectPokemon={(name) => {
                setSelected(name)
                setViewMode('pokemon')
              }}
            />
          </div>
        ) : viewMode === 'movedex' ? (
          <div className="flex-1 overflow-hidden">
            <MovedexView selectedGame={selectedGame} focusedMove={focusedMove} onClearFocusedMove={() => setFocusedMove(null)} />
          </div>
        ) : viewMode === 'natures' ? (
          <NaturesView />
        ) : viewMode === 'trainers' ? (
          <>
            {/* Trainer list */}
            <div style={{ width: listWidth }} className="flex-shrink-0 flex flex-col overflow-hidden">
              <TrainerList
                selectedGame={selectedGame}
                selected={selectedTrainer}
                onSelect={setSelectedTrainer}
                width={listWidth}
              />
            </div>
            <div
              onMouseDown={onDragStart}
              className="w-1 flex-shrink-0 bg-gray-700 hover:bg-blue-500 cursor-col-resize transition-colors"
            />

            {/* Trainer detail */}
            <div className="flex-1 overflow-hidden">
              {selectedTrainer ? (
                <TrainerDetail
                  trainerId={selectedTrainer}
                  selectedGame={selectedGame}
                  onShowOnMap={mapGames?.includes(selectedGame) ? (id) => showOnMap(selectedGame, { kind: 'trainer', id }) : undefined}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-600 h-full">
                  Select a trainer
                </div>
              )}
            </div>

            {/* Speed rankings */}
            <div style={{ width: listWidth }} className="flex-shrink-0 border-l border-gray-700 overflow-hidden">
              <TrainerSpeedList selectedGame={selectedGame} onSelect={setSelectedTrainer} />
            </div>
          </>
        ) : (
          <>
            {/* Species list */}
            {listOpen && (
              <>
                <div style={{ width: listWidth }} className="flex-shrink-0 flex flex-col overflow-hidden">
                  <PokemonList ref={listRef} selected={selected} selectedGame={selectedGame} onSelect={clearCompareOnSelect} onFilteredChange={setFilteredNames} onCompare={handleCompare} onSelfCompare={handleSelfCompare} onTripleCompare={handleTripleCompare} comparingWith={comparingWith} width={listWidth} />
                </div>
                <div
                  onMouseDown={onDragStart}
                  className="w-1 flex-shrink-0 bg-gray-700 hover:bg-blue-500 cursor-col-resize transition-colors"
                />
              </>
            )}

            {/* Species detail or comparison */}
            <div className="flex-1 overflow-hidden relative">
              <button
                onClick={() => setListOpen(o => !o)}
                className="absolute top-2 left-2 z-10 p-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                title={listOpen ? 'Hide list' : 'Show list'}
              >
                {listOpen ? '◀' : '▶'}
              </button>

              {gameLoading ? (
                <div className="h-full flex items-center justify-center text-gray-600">Loading {selectedGame}…</div>
              ) : selected && comparingWith && comparingThird ? (
                <TripleComparisonView
                  name1={selected}
                  name2={comparingWith}
                  name3={comparingThird}
                  selectedGame={selectedGame}
                  onSelect1={setSelected}
                  onSelect2={setComparingWith}
                  onSelect3={setComparingThird}
                  onExit={handleExitCompare}
                  onNavigate={clearCompareOnSelect}
                  onCompare={handleCompare}
                  onSelfCompare={handleSelfCompare}
                  onTripleCompare={handleTripleCompare}
                />
              ) : selected && comparingWith ? (
                <ComparisonView
                  leftName={selected}
                  rightName={comparingWith}
                  selectedGame={selectedGame}
                  onSelectLeft={setSelected}
                  onSelectRight={setComparingWith}
                  onExit={handleExitCompare}
                  onNavigate={clearCompareOnSelect}
                  onCompare={handleCompare}
                  onSelfCompare={handleSelfCompare}
                  onTripleCompare={handleTripleCompare}
                />
              ) : selected && selfCompare ? (
                <SelfComparisonView
                  key={`${selected}-${selectedGame}-${selfCompareRightGame ?? ''}`}
                  pokemonName={selected}
                  initialGame={selectedGame}
                  initialRightGame={selfCompareRightGame ?? undefined}
                  onExit={handleExitSelfCompare}
                  onNavigate={clearCompareOnSelect}
                  onCompare={handleCompare}
                  onSelfCompare={handleSelfCompare}
                />
              ) : selected ? (
                <PokemonDetail
                  pokemonName={selected}
                  selectedGame={selectedGame}
                  onSelect={setSelected}
                  onCompare={handleCompare}
                  filteredNames={filteredNames}
                  onSelfCompare={handleSelfCompare}
                  testSet={moveTestSet}
                  onTestSetChange={setMoveTestSet}
                  onShowOnMap={mapGames?.includes(selectedGame) ? (species) => showOnMap(selectedGame, { kind: 'species', species }) : undefined}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-600">
                  Select a Pokémon
                </div>
              )}
            </div>
          </>
        )}

        {/* Damage calculator stays mounted across tab switches (hidden, not
            unmounted) so the user's in-progress edits are preserved and they
            return right where they left off. */}
        {statsVisited && (
          <div className={viewMode === 'stats' && !gameLoading ? 'flex-1 overflow-hidden' : 'hidden'}>
            <StatsView
              selectedGame={selectedGame}
              initialPokemon={selected}
            />
          </div>
        )}
        {damageVisited && (
          <div className={viewMode === 'damage' && !gameLoading ? 'flex-1 overflow-hidden' : 'hidden'}>
            <DamageView
              selectedGame={selectedGame}
              initialPokemon={selected}
              initialTrainerId={selectedTrainer}
              trainerRequest={damageTrainerRequest}
              initialMoves={moveTestSet}
            />
          </div>
        )}
      </div>

      {spotlight && (
        <SpotlightSearch
          onSelect={handleSpotlightSelect}
          onClose={() => { setSpotlight(false); setSpotlightCompare(false) }}
          comparingName={spotlightCompare ? selected : null}
        />
      )}

      {trainerSpotlight && (
        <TrainerSpotlightSearch
          currentGame={selectedGame}
          onSelect={handleTrainerSpotlightSelect}
          onClose={() => setTrainerSpotlight(false)}
        />
      )}

      {moveSpotlight && (
        <MoveSpotlightSearch
          onSelect={handleMoveSpotlightSelect}
          onClose={() => setMoveSpotlight(false)}
        />
      )}

      {bannedMovesModalOpen && (
        <BannedMovesModal
          userBans={userBans}
          onChange={handleUserBansChange}
          onClose={() => setBannedMovesModalOpen(false)}
          initialGame={selectedGame}
        />
      )}

      {bulkComparePrompt && (
        <BulkCompareExportDialog
          species={bulkComparePrompt.species}
          game={bulkComparePrompt.game}
          customArt={bulkComparePrompt.custom}
          onClose={() => setBulkComparePrompt(null)}
          onConfirm={(compareWith, customArtwork) => {
            const { species, game } = bulkComparePrompt
            setBulkComparePrompt(null)
            void runBulkExport(species, game, compareWith, customArtwork)
          }}
        />
      )}

      {versusPrompt && (
        <VersusExportDialog
          initialLeft={versusPrompt.left}
          initialRight={versusPrompt.right}
          initialGame={versusPrompt.game}
          onClose={() => setVersusPrompt(null)}
          onConfirm={request => {
            setVersusPrompt(null)
            void runVersusExport(request)
          }}
        />
      )}

      {showShortcutsModal && (
        <KeyboardShortcutsModal
          bindings={bindings}
          overrides={overrides}
          onSetBinding={setBinding}
          onResetBinding={resetBinding}
          onResetAll={resetAll}
          onClose={() => setShowShortcutsModal(false)}
        />
      )}

      {issuesUi.ui}

      <UpdateBanner />
    </div>
    </UnobtainableMovesContext.Provider>
    </IncludeTypeEffInExportsContext.Provider>
    </ShowUbstContext.Provider>
    </ShowWbstContext.Provider>
    </ShowBulkContext.Provider>
    </ShowMovepoolDiffContext.Provider>
  )
}

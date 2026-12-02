import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Bet, BetBook, Pass } from '../src/brain/fly'
import { previousPanamaWeek, weeklyDiary } from '../src/football/weeklyDiary'
import type { RunLog } from '../src/football/runLog'

const bet = (overrides: Partial<Bet>): Bet => ({
  id: 'bet:1', matchId: 'af:1', phase: 'live', placedAt: '2026-11-20T12:00:00.000Z', kickoff: '2026-11-25T01:30:00.000Z',
  home: 'home-fc', away: 'away-cd', market: '1x2', options: [], selection: 'home', odds: 2, stake: 1, boldness: 0.5,
  dared: false, tilted: false, activeKcs: [], status: 'open', payout: 0, bankrollAfter: 0, result: null, bankrupt: false, ...overrides,
})

test('previousPanamaWeek is the Panama Monday-to-Sunday week that ended before now', () => {
  assert.deepEqual(previousPanamaWeek(new Date('2026-12-07T13:17:00Z')), { from: '2026-11-30', to: '2026-12-06' })
  // 03:00 UTC is still Sunday in Panama.
  assert.deepEqual(previousPanamaWeek(new Date('2026-12-07T03:00:00Z')), { from: '2026-11-23', to: '2026-11-29' })
  assert.deepEqual(previousPanamaWeek(new Date('2026-12-09T15:00Z')), { from: '2026-11-30', to: '2026-12-06' })
})

test('A quiet week posts nothing, even when a run failed', () => {
  const runs: RunLog = { runs: [{ at: '2026-11-25T17:00:00.000Z', job: 'fly-daily', ok: false, error: 'HTTP 503' }] }
  assert.equal(weeklyDiary({ book: { bets: [] }, runs, bankroll: 20, from: '2026-11-23', to: '2026-11-29' }), null)
})

test('weeklyDiary writes the full diary of a week', () => {
  const pass: Pass = {
    matchId: 'af:5', decidedAt: '2026-11-26T18:00:00.000Z', kickoff: '2026-11-29T01:00:00.000Z', home: 'cd-del-este', away: 'san-miguelito',
    homeName: 'CD del Este', awayName: 'San Miguelito', options: [], reason: 'broke',
  }
  const book: BetBook = {
    bets: [
      bet({ id: 'bet:won', matchId: 'af:1', status: 'won', kickoff: '2026-11-28T01:30:00.000Z', selection: 'home', odds: 2.54, stake: 2.83, payout: 7.19, result: '1-0', home: 'san-francisco', away: 'arabe-unido', homeName: 'San Francisco FC', awayName: 'Árabe Unido' }),
      bet({ id: 'bet:lost', matchId: 'af:2', status: 'lost', kickoff: '2026-11-26T01:00:00.000Z', selection: 'away', odds: 2.5, stake: 3, payout: 0, result: '2-1', home: 'tauro', away: 'plaza-amador', homeName: 'Tauro FC', awayName: 'Plaza Amador' }),
      // Settled the week before: it must not show up, nor count in the week's result.
      bet({ id: 'bet:old', matchId: 'af:3', status: 'won', kickoff: '2026-11-20T01:30:00.000Z', selection: 'home', odds: 3, stake: 2, payout: 6, result: '3-0' }),
      bet({ id: 'bet:open', matchId: 'af:4', status: 'open', placedAt: '2026-11-25T17:06:19.755Z', kickoff: '2026-12-05T23:00:00.000Z', selection: 'home', odds: 2.35, stake: 1.5, home: 'alianza', away: 'veraguas', homeName: 'Alianza FC', awayName: 'Veraguas United' }),
    ],
    passes: [pass],
  }
  const runs: RunLog = { runs: [{ at: '2026-11-27T15:42:00.000Z', job: 'sync-matches', ok: true, warnings: ['lookupevent.php returned no events for af:7000'] }] }
  const expected = [
    '### Semana del 23 nov al 29 nov',
    '',
    'Saldo actual: B/. 47.99. Resultado de la semana: +1.36.',
    '',
    '**Cobradas**',
    '- Tauro FC vs Plaza Amador (2-1), 25 nov: visita (Plaza Amador) @2.50, B/. 3.00. Perdió (-3.00).',
    '- San Francisco FC vs Árabe Unido (1-0), 27 nov: local (San Francisco FC) @2.54, B/. 2.83. Ganó B/. 7.19 (+4.36).',
    '',
    '**Apuestas abiertas**',
    '- Alianza FC vs Veraguas United, 5 dic: local (Alianza FC) @2.35, B/. 1.50.',
    '',
    '**Pasó**',
    '- CD del Este vs San Miguelito, 28 nov: sin saldo suficiente.',
    '',
    '**Avisos**',
    '- 27 nov: sync-matches: lookupevent.php returned no events for af:7000',
    '',
    '[Ver la mosca](https://la-mosca.pages.dev)',
  ].join('\n')
  assert.equal(weeklyDiary({ book, runs, bankroll: 47.99, from: '2026-11-23', to: '2026-11-29' }), expected)
})

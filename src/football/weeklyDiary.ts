import type { BetBook, Bet } from '../brain/fly'
import { panamaDay, type RunLog } from './runLog'

export const SITE_URL = 'https://la-mosca.pages.dev'

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const DAY_MS = 86_400_000

// Date math on 'YYYY-MM-DD' strings stays at UTC midnight: no local time is involved.
const utc = (day: string) => {
  const [year, month, date] = day.split('-').map(Number)
  return Date.UTC(year, month - 1, date)
}
const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10)

// The Panama week (Monday to Sunday) that ended before `now`: both dates YYYY-MM-DD, inclusive.
export const previousPanamaWeek = (now: Date): { from: string; to: string } => {
  const today = panamaDay(now.toISOString())
  const sinceMonday = (new Date(utc(today)).getUTCDay() + 6) % 7
  const monday = utc(today) - sinceMonday * DAY_MS
  return { from: dayOf(monday - 7 * DAY_MS), to: dayOf(monday - DAY_MS) }
}

// A bare YYYY-MM-DD is already a Panama day; anything else is a timestamp to convert.
const panamaDate = (iso: string) => iso.length === 10 ? iso : panamaDay(iso)

const shortDate = (iso: string) => {
  const [, month, date] = panamaDate(iso).split('-')
  return `${Number(date)} ${MONTHS[Number(month) - 1]}`
}

const money = (n: number) => `B/. ${n.toFixed(2)}`

// Rounded to cents first so -0.00 is never printed.
const signed = (n: number) => {
  const cents = Math.round(n * 100) / 100
  return cents >= 0 ? `+${cents.toFixed(2)}` : cents.toFixed(2)
}

const round2 = (n: number) => Math.round(n * 100) / 100

interface Named { home: string; away: string; homeName?: string; awayName?: string }
const name = (entry: Named, side: 'home' | 'away') => side === 'home' ? entry.homeName ?? entry.home : entry.awayName ?? entry.away
const pick = (bet: Bet) => bet.selection === 'home' ? `local (${name(bet, 'home')})` : bet.selection === 'away' ? `visita (${name(bet, 'away')})` : 'empate'

const verdict = (bet: Bet) => {
  if (bet.status === 'won') return `Ganó ${money(bet.payout)} (${signed(bet.payout - bet.stake)}).`
  if (bet.status === 'lost') return `Perdió (${signed(-bet.stake)}).`
  return `Anulada, se devolvió ${money(bet.payout)}.`
}

export const weeklyDiary = (input: { book: BetBook; runs: RunLog; bankroll: number; from: string; to: string }): string | null => {
  const { book, runs, bankroll, from, to } = input
  const inWeek = (iso: string) => {
    const day = panamaDay(iso)
    return day >= from && day <= to
  }
  const byKickoff = (a: { kickoff: string }, b: { kickoff: string }) => a.kickoff < b.kickoff ? -1 : a.kickoff > b.kickoff ? 1 : 0
  const settled = book.bets.filter(bet => bet.status !== 'open' && inWeek(bet.kickoff)).sort(byKickoff)
  const placed = book.bets.filter(bet => bet.status === 'open' && inWeek(bet.placedAt)).sort(byKickoff)
  const passed = (book.passes ?? []).filter(pass => inWeek(pass.decidedAt)).sort(byKickoff)
  const notes = runs.runs.filter(run => inWeek(run.at)).flatMap(run => [
    ...(run.ok === false ? [`${shortDate(run.at)}: ${run.job}: ${run.error ?? 'error'}`] : []),
    ...(run.warnings ?? []).map(warning => `${shortDate(run.at)}: ${run.job}: ${warning}`),
  ])
  if (!settled.length && !placed.length && !passed.length) return null

  const net = round2(settled.reduce((sum, bet) => sum + bet.payout - bet.stake, 0))
  const sections = [`### Semana del ${shortDate(from)} al ${shortDate(to)}\n\nSaldo actual: ${money(bankroll)}. Resultado de la semana: ${signed(net)}.`]
  if (settled.length) sections.push(['**Cobradas**', ...settled.map(bet =>
    `- ${name(bet, 'home')} vs ${name(bet, 'away')} (${bet.result ?? 'sin resultado'}), ${shortDate(bet.kickoff)}: ${pick(bet)} @${bet.odds.toFixed(2)}, ${money(bet.stake)}. ${verdict(bet)}`)].join('\n'))
  if (placed.length) sections.push(['**Apuestas abiertas**', ...placed.map(bet =>
    `- ${name(bet, 'home')} vs ${name(bet, 'away')}, ${shortDate(bet.kickoff)}: ${pick(bet)} @${bet.odds.toFixed(2)}, ${money(bet.stake)}.`)].join('\n'))
  if (passed.length) sections.push(['**Pasó**', ...passed.map(pass =>
    `- ${name(pass, 'home')} vs ${name(pass, 'away')}, ${shortDate(pass.kickoff)}${pass.reason === 'broke' ? ': sin saldo suficiente' : ''}.`)].join('\n'))
  if (notes.length) sections.push(['**Avisos**', ...notes.map(note => `- ${note}`)].join('\n'))
  sections.push(`[Ver la mosca](${SITE_URL})`)
  return sections.join('\n\n')
}

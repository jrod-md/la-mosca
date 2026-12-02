// Prints the Spanish weekly diary of the fly's betting activity; the workflow posts this text
// as a comment on the weekly GitHub issue. `--to YYYY-MM-DD` runs a manual week ending that day.
import { readFileSync } from 'node:fs'
import type { BetBook } from '../src/brain/fly'
import type { RunLog } from '../src/football/runLog'
import { previousPanamaWeek, weeklyDiary } from '../src/football/weeklyDiary'

const read = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T
const shiftDays = (day: string, days: number) => {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10)
}

const at = process.argv.indexOf('--to')
const manual = at < 0 ? null : process.argv[at + 1]
const week = manual ? { to: manual, from: shiftDays(manual, -6) } : previousPanamaWeek(new Date())
const book = read<BetBook>('data/fly/bets.json')
const runs = read<RunLog>('data/runs.json')
const bankroll = read<{ state: { bankroll: number } }>('data/fly/state.json').state.bankroll

const text = weeklyDiary({ book, runs, bankroll, ...week })
if (text !== null) process.stdout.write(text + '\n')

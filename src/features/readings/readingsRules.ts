import { TranslationKey } from '../../i18n/en'
import { HealthReading, ReadingKind } from '../../types/case'

export interface ReadingKindConfig {
  kind: ReadingKind
  labelKey: TranslationKey
  unit: string
  min: number
  max: number
  typicalMin: number
  typicalMax: number
  trendTolerance: number
  step: string
  placeholder: string
}

export const READING_CONFIGS: readonly ReadingKindConfig[] = [
  {
    kind: 'bp_sys',
    labelKey: 'readings.kind.bp_sys',
    unit: 'mmHg',
    min: 50,
    max: 260,
    typicalMin: 90,
    typicalMax: 139,
    trendTolerance: 5,
    step: '1',
    placeholder: 'e.g., 120',
  },
  {
    kind: 'bp_dia',
    labelKey: 'readings.kind.bp_dia',
    unit: 'mmHg',
    min: 30,
    max: 160,
    typicalMin: 60,
    typicalMax: 89,
    trendTolerance: 4,
    step: '1',
    placeholder: 'e.g., 80',
  },
  {
    kind: 'pulse',
    labelKey: 'readings.kind.pulse',
    unit: 'bpm',
    min: 30,
    max: 220,
    typicalMin: 60,
    typicalMax: 100,
    trendTolerance: 5,
    step: '1',
    placeholder: 'e.g., 74',
  },
  {
    kind: 'temp',
    labelKey: 'readings.kind.temp',
    unit: '°C',
    min: 30,
    max: 45,
    typicalMin: 36.1,
    typicalMax: 37.5,
    trendTolerance: 0.4,
    step: '0.1',
    placeholder: 'e.g., 36.8',
  },
  {
    kind: 'sugar',
    labelKey: 'readings.kind.sugar',
    unit: 'mg/dL',
    min: 20,
    max: 600,
    typicalMin: 70,
    typicalMax: 140,
    trendTolerance: 10,
    step: '1',
    placeholder: 'e.g., 105',
  },
] as const

export const READING_CONFIG_MAP: Record<ReadingKind, ReadingKindConfig> =
  Object.fromEntries(
    READING_CONFIGS.map((cfg) => [cfg.kind, cfg])
  ) as Record<ReadingKind, ReadingKindConfig>

export type ReadingTrend = 'rising' | 'steady' | 'falling'

/**
 * Validates that a reading value falls within the allowed database check bounds.
 */
export function validateReadingValue(
  kind: ReadingKind,
  rawValue: string
): { valid: true; value: number } | { valid: false; config: ReadingKindConfig } {
  const cfg = READING_CONFIG_MAP[kind]
  const trimmed = rawValue.trim()
  if (!trimmed) {
    return { valid: false, config: cfg }
  }
  const num = Number(trimmed)
  if (!Number.isFinite(num) || num < cfg.min || num > cfg.max) {
    return { valid: false, config: cfg }
  }
  return { valid: true, value: Number(num.toFixed(1)) }
}

/**
 * Returns true if the value falls outside the typical reference range.
 */
export function isOutsideTypicalRange(
  kind: ReadingKind,
  value: number
): boolean {
  const cfg = READING_CONFIG_MAP[kind]
  return value < cfg.typicalMin || value > cfg.typicalMax
}

function toLocalDayKey(isoDate: string): string {
  const d = new Date(isoDate)
  if (Number.isNaN(d.getTime())) return isoDate
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Computes a simple rule-based trend ("rising", "steady", or "falling") by
 * comparing the average of the last 2 days with the first 2 days.
 */
export function computeReadingTrend(
  readingsAsc: HealthReading[],
  kind: ReadingKind
): ReadingTrend | null {
  if (readingsAsc.length < 2) {
    return null
  }

  const byDay = new Map<string, number[]>()
  for (const item of readingsAsc) {
    const key = toLocalDayKey(item.createdAt)
    const list = byDay.get(key) ?? []
    list.push(item.value)
    byDay.set(key, list)
  }

  const dailyAverages = Array.from(byDay.entries())
    .sort(([dayA], [dayB]) => dayA.localeCompare(dayB))
    .map(([, values]) => values.reduce((sum, v) => sum + v, 0) / values.length)

  if (dailyAverages.length < 2) {
    const first = readingsAsc[0].value
    const last = readingsAsc[readingsAsc.length - 1].value
    const tol = READING_CONFIG_MAP[kind].trendTolerance
    if (last - first > tol) return 'rising'
    if (last - first < -tol) return 'falling'
    return 'steady'
  }

  const firstTwo = dailyAverages.slice(0, 2)
  const lastTwo = dailyAverages.slice(-2)
  const firstAvg = firstTwo.reduce((sum, v) => sum + v, 0) / firstTwo.length
  const lastAvg = lastTwo.reduce((sum, v) => sum + v, 0) / lastTwo.length
  const diff = lastAvg - firstAvg
  const tolerance = READING_CONFIG_MAP[kind].trendTolerance

  if (diff > tolerance) return 'rising'
  if (diff < -tolerance) return 'falling'
  return 'steady'
}

/**
 * Generates 7 days of realistic simulated readings for pulse, bp_sys, bp_dia, and temp.
 */
export function buildSevenDayDemoReadings(): Array<{
  kind: ReadingKind
  value: number
  createdAt: string
}> {
  const pulseSeries = [74, 76, 72, 78, 75, 73, 76]
  const bpSysSeries = [118, 120, 117, 122, 119, 118, 121]
  const bpDiaSeries = [76, 78, 75, 80, 77, 76, 78]
  const tempSeries = [36.6, 36.7, 36.6, 36.8, 36.7, 36.6, 36.7]

  const rows: Array<{ kind: ReadingKind; value: number; createdAt: string }> =
    []
  const now = new Date()

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(now)
    dayDate.setDate(now.getDate() - (6 - i))
    dayDate.setHours(9, 0, 0, 0)
    const iso = dayDate.toISOString()

    rows.push(
      { kind: 'pulse', value: pulseSeries[i], createdAt: iso },
      { kind: 'bp_sys', value: bpSysSeries[i], createdAt: iso },
      { kind: 'bp_dia', value: bpDiaSeries[i], createdAt: iso },
      { kind: 'temp', value: tempSeries[i], createdAt: iso }
    )
  }

  return rows
}

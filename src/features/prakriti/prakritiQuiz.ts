import { TranslationKey } from '../../i18n/en'
import { DominantDosha, DoshaType } from '../../types/case'

export interface PrakritiOption {
  dosha: DoshaType
  labelKey: TranslationKey
}

export interface PrakritiQuestion {
  id: string
  promptKey: TranslationKey
  options: readonly PrakritiOption[]
}

export const PRAKRITI_QUESTIONS: readonly PrakritiQuestion[] = [
  {
    id: 'q1',
    promptKey: 'prakriti.q1.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q1.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q1.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q1.kapha' },
    ],
  },
  {
    id: 'q2',
    promptKey: 'prakriti.q2.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q2.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q2.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q2.kapha' },
    ],
  },
  {
    id: 'q3',
    promptKey: 'prakriti.q3.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q3.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q3.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q3.kapha' },
    ],
  },
  {
    id: 'q4',
    promptKey: 'prakriti.q4.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q4.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q4.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q4.kapha' },
    ],
  },
  {
    id: 'q5',
    promptKey: 'prakriti.q5.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q5.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q5.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q5.kapha' },
    ],
  },
  {
    id: 'q6',
    promptKey: 'prakriti.q6.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q6.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q6.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q6.kapha' },
    ],
  },
  {
    id: 'q7',
    promptKey: 'prakriti.q7.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q7.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q7.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q7.kapha' },
    ],
  },
  {
    id: 'q8',
    promptKey: 'prakriti.q8.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q8.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q8.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q8.kapha' },
    ],
  },
  {
    id: 'q9',
    promptKey: 'prakriti.q9.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q9.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q9.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q9.kapha' },
    ],
  },
  {
    id: 'q10',
    promptKey: 'prakriti.q10.prompt',
    options: [
      { dosha: 'Vata', labelKey: 'prakriti.q10.vata' },
      { dosha: 'Pitta', labelKey: 'prakriti.q10.pitta' },
      { dosha: 'Kapha', labelKey: 'prakriti.q10.kapha' },
    ],
  },
] as const

export interface PrakritiScores {
  vata: number
  pitta: number
  kapha: number
  dominant: DominantDosha
}

/**
 * Calculates Vata, Pitta, and Kapha percentages (0-100) and determines
 * the dominant type ("Mixed" if the top two scores are within 10 points).
 */
export function calculatePrakritiScores(
  answers: Record<string, DoshaType>
): PrakritiScores {
  let vataCount = 0
  let pittaCount = 0
  let kaphaCount = 0

  for (const question of PRAKRITI_QUESTIONS) {
    const choice = answers[question.id]
    if (choice === 'Vata') vataCount += 1
    else if (choice === 'Pitta') pittaCount += 1
    else if (choice === 'Kapha') kaphaCount += 1
  }

  const total = vataCount + pittaCount + kaphaCount
  if (total === 0) {
    return { vata: 0, pitta: 0, kapha: 0, dominant: 'Mixed' }
  }

  const vata = Math.round((vataCount / total) * 100)
  const pitta = Math.round((pittaCount / total) * 100)
  const kapha = Math.max(0, 100 - vata - pitta)

  const scoreEntries: Array<{ dosha: DoshaType; score: number }> = [
    { dosha: 'Vata', score: vata },
    { dosha: 'Pitta', score: pitta },
    { dosha: 'Kapha', score: kapha },
  ]
  const ranked = [...scoreEntries].sort((a, b) => b.score - a.score)

  const dominant: DominantDosha =
    ranked[0].score - ranked[1].score <= 10 ? 'Mixed' : ranked[0].dosha

  return { vata, pitta, kapha, dominant }
}

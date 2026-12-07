export interface VoiceLanguageOption {
  code: 'en-IN' | 'hi-IN' | 'or-IN'
  label: string
}

export const VOICE_LANGUAGES: readonly VoiceLanguageOption[] = [
  { code: 'en-IN', label: 'English (en-IN)' },
  { code: 'hi-IN', label: 'Hindi (hi-IN)' },
  { code: 'or-IN', label: 'Odia (or-IN)' },
] as const

export type VoiceLanguageCode = VoiceLanguageOption['code']

export interface FollowUpQuestion {
  id: string
  prompt: string
  placeholder: string
}

interface FollowUpRule {
  keywords: readonly string[]
  questions: readonly FollowUpQuestion[]
}

const FOLLOW_UP_RULES: readonly FollowUpRule[] = [
  {
    keywords: ['pain', 'ache', 'sore'],
    questions: [
      {
        id: 'pain-location',
        prompt: 'Where exactly is the pain?',
        placeholder: 'e.g., Right knee, lower back (optional)',
      },
      {
        id: 'pain-quality',
        prompt: 'Is it sharp or dull?',
        placeholder: 'e.g., Sharp when bending, dull at rest (optional)',
      },
    ],
  },
  {
    keywords: ['fever', 'temperature', 'chills'],
    questions: [
      {
        id: 'fever-reading',
        prompt: 'Do you have a thermometer reading?',
        placeholder: 'e.g., 101°F / 38.3°C, or not measured (optional)',
      },
      {
        id: 'fever-chills',
        prompt: 'Do you also have chills or body ache?',
        placeholder: 'e.g., Mild chills since yesterday (optional)',
      },
    ],
  },
  {
    keywords: ['cough', 'phlegm', 'sputum', 'throat'],
    questions: [
      {
        id: 'cough-type',
        prompt: 'Is it dry or with phlegm?',
        placeholder: 'e.g., Dry cough, or clear/yellow phlegm (optional)',
      },
      {
        id: 'cough-timing',
        prompt: 'Is it worse at night or when lying down?',
        placeholder: 'e.g., Worse at night (optional)',
      },
    ],
  },
  {
    keywords: [
      'stomach',
      'abdomen',
      'belly',
      'vomit',
      'vomiting',
      'nausea',
      'loose motion',
      'diarrhea',
    ],
    questions: [
      {
        id: 'stomach-gi',
        prompt: 'Any vomiting or loose motion?',
        placeholder: 'e.g., Two loose motions today, no vomiting (optional)',
      },
      {
        id: 'stomach-food',
        prompt: 'Does eating or drinking change it?',
        placeholder: 'e.g., Worse after meals (optional)',
      },
    ],
  },
  {
    keywords: ['headache', 'head ache', 'migraine'],
    questions: [
      {
        id: 'headache-vision',
        prompt: 'Do you also have vision problems?',
        placeholder: 'e.g., No vision changes, or blurry vision (optional)',
      },
      {
        id: 'headache-side',
        prompt: 'Is it on one side or across the whole head?',
        placeholder: 'e.g., Forehead / one side (optional)',
      },
    ],
  },
  {
    keywords: ['rash', 'skin', 'itch', 'itching'],
    questions: [
      {
        id: 'skin-location',
        prompt: 'Where on the body is it located?',
        placeholder: 'e.g., Both forearms (optional)',
      },
      {
        id: 'skin-appearance',
        prompt: 'Is it itchy, raised, or spreading?',
        placeholder: 'e.g., Itchy and slightly raised (optional)',
      },
    ],
  },
]

/**
 * Returns 2-3 fixed, fact-gathering follow-up questions based on keywords in the text.
 */
export function getFollowUpQuestions(problemText: string): FollowUpQuestion[] {
  const normalized = problemText.toLowerCase()
  if (!normalized.trim()) return []

  const selected: FollowUpQuestion[] = []
  const seenIds = new Set<string>()

  for (const rule of FOLLOW_UP_RULES) {
    const matches = rule.keywords.some((kw) => normalized.includes(kw))
    if (!matches) continue

    for (const q of rule.questions) {
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id)
        selected.push(q)
        if (selected.length >= 3) {
          return selected
        }
      }
    }
  }

  return selected
}

const EMERGENCY_PHRASES: readonly string[] = [
  'chest pain',
  "can't breathe",
  'cant breathe',
  'cannot breathe',
  'breathing difficulty',
  'difficulty breathing',
  'severe bleeding',
  'unconscious',
  'seizure',
  'stroke',
  'suicide',
  'self-harm',
  'self harm',
  'snake bite',
  'snakebite',
  'poison',
]

export const OUT_OF_SCOPE_ESCALATION_MESSAGE =
  'This may be urgent. Please call 112 or go to the nearest hospital now. This app cannot handle emergencies.'

/**
 * Detects emergency out-of-scope phrases in free-text problem descriptions.
 */
export function detectEmergencyPhrases(problemText: string): string[] {
  const normalized = problemText.toLowerCase().replace(/\s+/g, ' ').trim()
  if (!normalized) return []

  return EMERGENCY_PHRASES.filter((phrase) => normalized.includes(phrase))
}

/**
 * Appends answered follow-up questions to the problem text for doctor visibility.
 */
export function formatProblemWithFollowUps(
  problemText: string,
  questions: FollowUpQuestion[],
  answers: Record<string, string>
): string {
  const base = problemText.trim()
  const answeredLines = questions
    .map((q) => {
      const answer = (answers[q.id] ?? '').trim()
      return answer ? `- ${q.prompt} ${answer}` : null
    })
    .filter((line): line is string => line !== null)

  if (answeredLines.length === 0) {
    return base.slice(0, 2000)
  }

  return `${base}\n\nFollow-up details:\n${answeredLines.join('\n')}`.slice(
    0,
    2000
  )
}

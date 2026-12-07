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
    keywords: ['pain', 'ache', 'sore', 'दर्द', 'ଯନ୍ତ୍ରଣା', 'କଷ୍ଟ'],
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
    keywords: ['fever', 'temperature', 'chills', 'बुखार', 'ज्वर', 'ଜ୍ୱର'],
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
    keywords: ['cough', 'phlegm', 'sputum', 'throat', 'खांसी', 'खाँसी', 'କାଶ'],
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
      'पेट',
      'उल्टी',
      'दस्त',
      'ପେଟ',
      'ବାନ୍ତି',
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
    keywords: ['headache', 'head ache', 'migraine', 'सिरदर्द', 'सिर दर्द', 'ମୁଣ୍ଡବିନ୍ଧା'],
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
    keywords: ['rash', 'skin', 'itch', 'itching', 'खुजली', 'दाने', 'କୁଣ୍ଡିଆ'],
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

const STANDARD_GENERAL_QUESTIONS: readonly FollowUpQuestion[] = [
  {
    id: 'general-severity',
    prompt: 'How severe is it (mild, moderate, or strong)?',
    placeholder: 'e.g., Mild to moderate (optional)',
  },
  {
    id: 'general-triggers',
    prompt: 'What makes it better or worse, or are there other symptoms?',
    placeholder: 'e.g., Worse when walking, no fever (optional)',
  },
]

/**
 * Returns 2-3 fixed, fact-gathering follow-up questions based on keywords in the text,
 * falling back to standard general fact questions if no specific keyword matches.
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

  if (selected.length === 0) {
    return [...STANDARD_GENERAL_QUESTIONS]
  }

  return selected
}

const EMERGENCY_PHRASES: readonly string[] = [
  // English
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
  // Hindi (Devanagari & common Romanized)
  'सीने में दर्द',
  'छाती में दर्द',
  'सांस नहीं आ रही',
  'साँस नहीं आ रही',
  'सांस लेने में तकलीफ',
  'साँस लेने में तकलीफ',
  'सांस लेने में कठिनाई',
  'दम घुट',
  'तेज खून',
  'ज्यादा खून',
  'भारी रक्तस्राव',
  'बहुत खून बह',
  'बेहोश',
  'बेहोशी',
  'दौरा',
  'मिर्गी',
  'झटके',
  'लकवा',
  'स्ट्रोक',
  'आत्महत्या',
  'खुद को नुकसान',
  'सांप काटा',
  'सांप ने काटा',
  'साँप काटा',
  'साँप ने काटा',
  'जहर',
  'ज़हर',
  'seene mein dard',
  'chhati mein dard',
  'saans nahi',
  'saans lene mein',
  'behosh',
  'aatmahatya',
  'saamp kata',
  'zahar',
  'zeher',
  // Odia (Odia script & common Romanized)
  'ଛାତିରେ ଯନ୍ତ୍ରଣା',
  'ଛାତି ଯନ୍ତ୍ରଣା',
  'ଛାତିରେ କଷ୍ଟ',
  'ନିଶ୍ୱାସ ନେଇପାରୁନାହିଁ',
  'ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ',
  'ଶ୍ୱାସକଷ୍ଟ',
  'ଅତ୍ୟଧିକ ରକ୍ତସ୍ରାବ',
  'ପ୍ରବଳ ରକ୍ତସ୍ରାବ',
  'ରକ୍ତ ବହୁଛି',
  'ଅଚେତ',
  'ବେହୋସ',
  'ଚେତାଶୂନ୍ୟ',
  'ମୂର୍ଚ୍ଛା',
  'ବାତ',
  'ପକ୍ଷାଘାତ',
  'ଷ୍ଟ୍ରୋକ୍',
  'ଆତ୍ମହତ୍ୟା',
  'ନିଜକୁ କ୍ଷତି',
  'ସାପ କାମୁଡ଼ା',
  'ସାପ କାମୁଡ଼ିଛି',
  'ସାପ କାମୁଡିଛି',
  'ବିଷ',
  'chhatire jantrana',
  'swasakasta',
  'acheta',
  'atmahatya',
  'sapa kamuda',
  'bisha',
]

export const OUT_OF_SCOPE_ESCALATION_MESSAGE =
  'This may be urgent. Please call 112 or go to the nearest hospital now. This app cannot handle emergencies.'

/**
 * Detects emergency out-of-scope phrases (English, Hindi, Odia) in problem text.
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

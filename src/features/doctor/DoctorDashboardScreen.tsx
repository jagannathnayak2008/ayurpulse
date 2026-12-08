import type { User } from '@supabase/supabase-js'
import {
  FormEvent,
  Fragment,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react'
import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { ReadingsChartsPanel } from '../../components/ReadingsChartsPanel'
import { TranslationKey } from '../../i18n/en'
import { useTranslation } from '../../i18n/useTranslation'
import {
  checkCurrentDoctorSession,
  getAllCasesForDoctor,
  getLatestPrakritiByUserIds,
  getReadingsForUser,
  insertDoctorReply,
  signInDoctorWithPassword,
  signOutDoctor,
  summarizeCaseWithAI,
} from '../../services/caseService'
import {
  DominantDosha,
  HealthReading,
  IntakeCase,
  PrakritiResult,
  ScreenId,
} from '../../types/case'

const DOMINANT_KEY_MAP: Record<DominantDosha, TranslationKey> = {
  Vata: 'prakriti.dosha.Vata',
  Pitta: 'prakriti.dosha.Pitta',
  Kapha: 'prakriti.dosha.Kapha',
  Mixed: 'prakriti.dosha.Mixed',
}

interface DoctorDashboardScreenProps {
  onNavigate: (screen: ScreenId) => void
}

function renderBoldSegments(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

function renderAiSummary(summary: string): ReactNode {
  const lines = summary
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  const blocks: ReactNode[] = []
  let bulletBuffer: string[] = []

  const flushBullets = (keyPrefix: string) => {
    if (bulletBuffer.length === 0) return
    blocks.push(
      <ul
        key={keyPrefix}
        style={{ margin: '0.25rem 0 0', paddingLeft: '1.25rem' }}
      >
        {bulletBuffer.map((item, idx) => (
          <li key={idx} style={{ marginBottom: '0.25rem' }}>
            {renderBoldSegments(item)}
          </li>
        ))}
      </ul>
    )
    bulletBuffer = []
  }

  lines.forEach((line, index) => {
    const bulletMatch = line.match(/^(?:\*|-|•)\s+(.*)$/)
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1])
    } else {
      flushBullets(`bullets-${index}`)
      blocks.push(
        <p key={`para-${index}`} style={{ margin: '0.25rem 0 0' }}>
          {renderBoldSegments(line)}
        </p>
      )
    }
  })

  flushBullets('bullets-end')
  return blocks
}

export function DoctorDashboardScreen({
  onNavigate,
}: DoctorDashboardScreenProps) {
  const { t } = useTranslation()
  const [doctorUser, setDoctorUser] = useState<User | null>(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginErrors, setLoginErrors] = useState<{
    email?: string
    password?: string
  }>({})
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const [cases, setCases] = useState<IntakeCase[]>([])
  const [prakritiByUserId, setPrakritiByUserId] = useState<
    Record<string, PrakritiResult>
  >({})
  const [isLoadingCases, setIsLoadingCases] = useState(false)
  const [casesError, setCasesError] = useState<string | null>(null)

  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({})
  const [sendingCaseId, setSendingCaseId] = useState<string | null>(null)
  const [summaries, setSummaries] = useState<Record<string, string>>({})
  const [summaryErrors, setSummaryErrors] = useState<Record<string, string>>({})
  const [summarizingCaseId, setSummarizingCaseId] = useState<string | null>(
    null
  )
  const [openReadingsCaseIds, setOpenReadingsCaseIds] = useState<
    Record<string, boolean>
  >({})
  const [readingsByUserId, setReadingsByUserId] = useState<
    Record<string, HealthReading[]>
  >({})
  const [loadingReadingsUserId, setLoadingReadingsUserId] = useState<
    string | null
  >(null)
  const [readingsErrorByCaseId, setReadingsErrorByCaseId] = useState<
    Record<string, string>
  >({})

  const loadCases = useCallback(async () => {
    setIsLoadingCases(true)
    setCasesError(null)
    try {
      const allCases = await getAllCasesForDoctor()
      setCases(allCases)
      const userIds = allCases
        .map((c) => c.userId)
        .filter((id): id is string => Boolean(id))
      try {
        const prakritiMap = await getLatestPrakritiByUserIds(userIds)
        setPrakritiByUserId(prakritiMap)
      } catch {
        setPrakritiByUserId({})
      }
    } catch (err) {
      setCasesError(
        err instanceof Error ? err.message : 'Failed to load patient cases.'
      )
    } finally {
      setIsLoadingCases(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const verifySession = async () => {
      setIsCheckingAuth(true)
      setAuthError(null)
      try {
        const result = await checkCurrentDoctorSession()
        if (!active) return
        if (result.notDoctorMessage) {
          setAuthError(result.notDoctorMessage)
        }
        setDoctorUser(result.isDoctor ? result.user : null)
        if (result.isDoctor) {
          await loadCases()
        }
      } catch (err) {
        if (!active) return
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Could not verify doctor session.'
        )
        setDoctorUser(null)
      } finally {
        if (active) {
          setIsCheckingAuth(false)
        }
      }
    }

    void verifySession()
    return () => {
      active = false
    }
  }, [loadCases])

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError(null)

    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim()) {
      nextErrors.email = t('doctor.errEmail')
    }
    if (!password) {
      nextErrors.password = t('doctor.errPassword')
    }
    setLoginErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSigningIn(true)
    try {
      const verifiedUser = await signInDoctorWithPassword(email, password)
      setDoctorUser(verifiedUser)
      setPassword('')
      await loadCases()
    } catch (err) {
      setDoctorUser(null)
      setAuthError(
        err instanceof Error ? err.message : 'Could not sign in as doctor.'
      )
    } finally {
      setIsSigningIn(false)
    }
  }

  const handleSignOut = async () => {
    setIsSigningOut(true)
    setAuthError(null)
    try {
      await signOutDoctor()
      setDoctorUser(null)
      setCases([])
      setPrakritiByUserId({})
      setCasesError(null)
      setSummaries({})
      setSummaryErrors({})
      setOpenReadingsCaseIds({})
      setReadingsByUserId({})
      setReadingsErrorByCaseId({})
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not sign out.')
    } finally {
      setIsSigningOut(false)
    }
  }

  const handleReplySubmit = async (
    event: FormEvent<HTMLFormElement>,
    caseId: string
  ) => {
    event.preventDefault()
    const text = (drafts[caseId] ?? '').trim()
    if (!text) {
      setReplyErrors((prev) => ({
        ...prev,
        [caseId]: t('doctor.errReplyEmpty'),
      }))
      return
    }

    setSendingCaseId(caseId)
    setReplyErrors((prev) => {
      const next = { ...prev }
      delete next[caseId]
      return next
    })

    try {
      await insertDoctorReply(caseId, text)
      setDrafts((prev) => ({ ...prev, [caseId]: '' }))
      await loadCases()
    } catch (err) {
      setReplyErrors((prev) => ({
        ...prev,
        [caseId]:
          err instanceof Error ? err.message : 'Failed to send reply.',
      }))
    } finally {
      setSendingCaseId(null)
    }
  }

  const handleSummarize = async (caseId: string) => {
    setSummarizingCaseId(caseId)
    setSummaryErrors((prev) => {
      const next = { ...prev }
      delete next[caseId]
      return next
    })

    try {
      const summary = await summarizeCaseWithAI(caseId)
      setSummaries((prev) => ({ ...prev, [caseId]: summary }))
    } catch (err) {
      setSummaryErrors((prev) => ({
        ...prev,
        [caseId]:
          err instanceof Error
            ? err.message
            : 'Could not generate an AI summary right now. Please try again.',
      }))
    } finally {
      setSummarizingCaseId(null)
    }
  }

  const handleToggleReadings = async (caseItem: IntakeCase) => {
    const isCurrentlyOpen = Boolean(openReadingsCaseIds[caseItem.id])
    if (isCurrentlyOpen) {
      setOpenReadingsCaseIds((prev) => ({ ...prev, [caseItem.id]: false }))
      return
    }

    setOpenReadingsCaseIds((prev) => ({ ...prev, [caseItem.id]: true }))
    const targetUserId = caseItem.userId
    if (!targetUserId) {
      return
    }

    setLoadingReadingsUserId(targetUserId)
    setReadingsErrorByCaseId((prev) => {
      const next = { ...prev }
      delete next[caseItem.id]
      return next
    })

    try {
      const userReadings = await getReadingsForUser(targetUserId)
      setReadingsByUserId((prev) => ({ ...prev, [targetUserId]: userReadings }))
    } catch (err) {
      setReadingsErrorByCaseId((prev) => ({
        ...prev,
        [caseItem.id]:
          err instanceof Error
            ? err.message
            : 'Could not load patient readings.',
      }))
    } finally {
      setLoadingReadingsUserId(null)
    }
  }

  if (isCheckingAuth) {
    return (
      <div className="stack-lg">
        <h1 className="page-title">{t('doctor.title')}</h1>
        <div className="card" role="status">
          {t('doctor.checkingAuth')}
        </div>
      </div>
    )
  }

  if (!doctorUser) {
    return (
      <div className="stack-lg">
        <div className="stack-sm">
          <h1 className="page-title">{t('doctor.signInTitle')}</h1>
          <p className="page-subtitle">{t('doctor.signInSubtitle')}</p>
        </div>

        <form className="card stack-md" onSubmit={handleLoginSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="doctor-email" className="field-label">
              {t('doctor.emailLabel')}
            </label>
            <input
              id="doctor-email"
              type="email"
              autoComplete="email"
              className={`text-input${loginErrors.email ? ' has-error' : ''}`}
              placeholder={t('doctor.emailPlaceholder')}
              value={email}
              disabled={isSigningIn}
              onChange={(e) => {
                setEmail(e.target.value)
                if (loginErrors.email) {
                  setLoginErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
              aria-invalid={Boolean(loginErrors.email)}
            />
            {loginErrors.email && (
              <span className="field-error" role="status">
                {loginErrors.email}
              </span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="doctor-password" className="field-label">
              {t('doctor.passwordLabel')}
            </label>
            <input
              id="doctor-password"
              type="password"
              autoComplete="current-password"
              className={`text-input${loginErrors.password ? ' has-error' : ''}`}
              placeholder={t('doctor.passwordPlaceholder')}
              value={password}
              disabled={isSigningIn}
              onChange={(e) => {
                setPassword(e.target.value)
                if (loginErrors.password) {
                  setLoginErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              aria-invalid={Boolean(loginErrors.password)}
            />
            {loginErrors.password && (
              <span className="field-error" role="status">
                {loginErrors.password}
              </span>
            )}
          </div>

          {isSigningIn && (
            <div className="notice-box" role="status">
              {t('doctor.signingInStatus')}
            </div>
          )}

          {authError && (
            <div className="notice-box" role="alert">
              {authError}
            </div>
          )}

          <div className="btn-row">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSigningIn}
            >
              {isSigningIn ? t('doctor.signingInBtn') : t('doctor.signInBtn')}
            </button>
          </div>
        </form>
      </div>
    )
  }

  const urgentCount = cases.filter((item) => item.isUrgent).length

  return (
    <div className="stack-lg">
      <div className="case-header">
        <div className="stack-sm">
          <h1 className="page-title">{t('doctor.title')}</h1>
          <p className="page-subtitle">{t('doctor.subtitle')}</p>
          {doctorUser.email && (
            <span className="muted-text">
              {t('doctor.signedInAs', { email: doctorUser.email })}
            </span>
          )}
        </div>

        <div className="btn-row">
          <span className="badge badge-green">
            {t('doctor.totalBadge', { count: cases.length })}
          </span>
          {urgentCount > 0 && (
            <span className="badge badge-emergency">
              {t('doctor.urgentBadge', { count: urgentCount })}
            </span>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isLoadingCases}
            onClick={() => void loadCases()}
          >
            {isLoadingCases ? t('common.refreshing') : t('common.refresh')}
          </button>
          <button
            type="button"
            className="btn btn-subtle"
            disabled={isSigningOut}
            onClick={() => void handleSignOut()}
          >
            {isSigningOut
              ? t('doctor.signingOutBtn')
              : t('doctor.signOutBtn')}
          </button>
        </div>
      </div>

      <div className="notice-box" role="note">
        {t('doctor.demoNote')}
      </div>

      {authError && (
        <div className="notice-box" role="alert">
          {authError}
        </div>
      )}

      {isLoadingCases && (
        <div className="card" role="status">
          {t('doctor.loadingCases')}
        </div>
      )}

      {casesError && (
        <div className="notice-box" role="alert">
          <strong>{t('doctor.errorLoadingPrefix')}</strong> {casesError}
        </div>
      )}

      {!isLoadingCases && !casesError && cases.length === 0 && (
        <div className="card stack-md">
          <h2 className="section-title">{t('doctor.emptyTitle')}</h2>
          <p className="page-subtitle">{t('doctor.emptySubtitle')}</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('form')}
            >
              {t('doctor.openFormBtn')}
            </button>
          </div>
        </div>
      )}

      {!isLoadingCases && cases.length > 0 && (
        <div className="stack-md">
          {cases.map((item) => {
            const draft = drafts[item.id] ?? ''
            const error = replyErrors[item.id]
            const isSending = sendingCaseId === item.id
            const summary = summaries[item.id]
            const summaryError = summaryErrors[item.id]
            const isSummarizing = summarizingCaseId === item.id
            const isReadingsOpen = Boolean(openReadingsCaseIds[item.id])
            const patientReadings = item.userId
              ? readingsByUserId[item.userId] ?? []
              : []
            const isLoadingPatientReadings =
              Boolean(item.userId) && loadingReadingsUserId === item.userId
            const patientReadingsError = readingsErrorByCaseId[item.id]
            const patientPrakriti = item.userId
              ? prakritiByUserId[item.userId]
              : undefined
            const prakritiBadge = patientPrakriti ? (
              <span className="badge badge-green">
                {t('doctor.prakritiBadge', {
                  dominant: t(DOMINANT_KEY_MAP[patientPrakriti.dominant]),
                  vata: patientPrakriti.vata,
                  pitta: patientPrakriti.pitta,
                  kapha: patientPrakriti.kapha,
                })}
              </span>
            ) : undefined
            return (
              <CaseDetailsCard
                key={item.id}
                intakeCase={item}
                headerBadge={prakritiBadge}
              >
                <div className="stack-sm">
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isSummarizing}
                      onClick={() => void handleSummarize(item.id)}
                    >
                      {isSummarizing
                        ? t('doctor.summarizingBtn')
                        : t('doctor.summarizeBtn')}
                    </button>
                    {item.userId && (
                      <button
                        type="button"
                        className="btn btn-subtle"
                        onClick={() => void handleToggleReadings(item)}
                      >
                        {isReadingsOpen
                          ? t('doctor.hideReadingsBtn')
                          : t('doctor.viewReadingsBtn')}
                      </button>
                    )}
                  </div>

                  {isReadingsOpen && (
                    <div className="followup-box stack-md">
                      <div className="stack-sm">
                        <span className="field-label">
                          {t('doctor.readingsTitle')}
                        </span>
                        <span className="field-hint">
                          {t('readings.disclaimer')}
                        </span>
                      </div>

                      {isLoadingPatientReadings && (
                        <span className="field-hint" role="status">
                          {t('doctor.readingsLoading')}
                        </span>
                      )}

                      {patientReadingsError && (
                        <div className="notice-box" role="alert">
                          {patientReadingsError}
                        </div>
                      )}

                      {!isLoadingPatientReadings && !patientReadingsError && (
                        <ReadingsChartsPanel
                          readings={patientReadings}
                          emptyMessage={t('readings.doctorEmpty')}
                        />
                      )}
                    </div>
                  )}

                  {summary && (
                    <div
                      className="reply-item stack-sm"
                      role="region"
                      aria-label="AI summary draft"
                    >
                      <div className="reply-header">
                        <span className="badge badge-demo">
                          {t('doctor.aiLabel')}
                        </span>
                      </div>
                      <div>{renderAiSummary(summary)}</div>
                    </div>
                  )}

                  {summaryError && (
                    <div className="notice-box" role="alert">
                      {summaryError}
                    </div>
                  )}
                </div>

                <form
                  className="stack-sm"
                  onSubmit={(e) => void handleReplySubmit(e, item.id)}
                  noValidate
                >
                  <label htmlFor={`reply-${item.id}`} className="field-label">
                    {t('doctor.writeReplyLabel')}
                  </label>
                  <textarea
                    id={`reply-${item.id}`}
                    rows={2}
                    className={`text-area${error ? ' has-error' : ''}`}
                    placeholder={t('doctor.replyPlaceholder')}
                    value={draft}
                    disabled={isSending}
                    onChange={(e) => {
                      setDrafts((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                      if (error) {
                        setReplyErrors((prev) => {
                          const next = { ...prev }
                          delete next[item.id]
                          return next
                        })
                      }
                    }}
                  />
                  {error && (
                    <span className="field-error" role="status">
                      {error}
                    </span>
                  )}
                  <div className="btn-row">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isSending}
                    >
                      {isSending
                        ? t('doctor.sendingReplyBtn')
                        : t('doctor.sendReplyBtn')}
                    </button>
                  </div>
                </form>
              </CaseDetailsCard>
            )
          })}
        </div>
      )}
    </div>
  )
}

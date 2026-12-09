import { useEffect, useState, type ReactNode } from 'react'
import { ALL_USER_ROLES, type AppModule, type ModuleSection, type ModuleTone, type UserRole } from '../app/moduleTypes'
import { APP_LANGUAGES, useTranslation } from '../i18n/useTranslation'
import type { TranslationKey } from '../i18n/en'

interface ShellProps {
  modules: AppModule[]
  activeRoute: string
  onNavigate: (route: string) => void
  role: UserRole
  onRoleChange: (role: UserRole) => void
  isDemoMode: boolean
  children: ReactNode
}

const SECTION_LABEL_KEYS: Record<ModuleSection, TranslationKey> = {
  health: 'sections.health',
  cases: 'sections.cases',
  quickmeds: 'sections.quickmeds',
  agri: 'sections.agri',
  marketplace: 'sections.marketplace',
  platform: 'sections.platform',
}

const ROLE_LABEL_KEYS: Record<UserRole, TranslationKey> = {
  patient: 'roles.patient',
  doctor: 'roles.doctor',
  pharmacy: 'roles.pharmacy',
  farmer: 'roles.farmer',
  buyer: 'roles.buyer',
  health_worker: 'roles.health_worker',
  admin: 'roles.admin',
}

const ROLE_TONES: Record<UserRole, ModuleTone> = {
  patient: 'health',
  doctor: 'health',
  health_worker: 'health',
  pharmacy: 'quickmeds',
  farmer: 'agri',
  buyer: 'marketplace',
  admin: 'admin',
}

const ROLE_AVATARS: Record<UserRole, string> = {
  patient: 'PT',
  doctor: 'DR',
  pharmacy: 'RX',
  farmer: 'FM',
  buyer: 'BY',
  health_worker: 'HW',
  admin: 'AD',
}

function getToneClass(tone: ModuleTone | undefined): string {
  switch (tone) {
    case 'quickmeds':
      return 'tone-quickmeds-item'
    case 'agri':
      return 'tone-agri-item'
    case 'marketplace':
      return 'tone-marketplace-item'
    case 'admin':
      return 'tone-admin-item'
    default:
      return ''
  }
}

function groupNavModules(modules: AppModule[]): Array<{
  section: ModuleSection
  items: AppModule[]
}> {
  const order: ModuleSection[] = [
    'health',
    'cases',
    'quickmeds',
    'agri',
    'marketplace',
    'platform',
  ]
  const visible = modules.filter((m) => m.showInNav !== false)
  return order
    .map((section) => ({
      section,
      items: visible.filter((m) => m.section === section),
    }))
    .filter((group) => group.items.length > 0)
}

export function Shell({
  modules,
  activeRoute,
  onNavigate,
  role,
  onRoleChange,
  isDemoMode,
  children,
}: ShellProps) {
  const { language, setLanguage, t } = useTranslation()
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  )
  const [moreOpen, setMoreOpen] = useState(false)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const navGroups = groupNavModules(modules)
  const visibleNavItems = modules.filter((m) => m.showInNav !== false)
  const primaryMobileItems = visibleNavItems.slice(0, 4)
  const roleTone = ROLE_TONES[role]
  const homeRoute = visibleNavItems[0]?.route ?? 'landing'

  const handleSelectNav = (route: string) => {
    setMoreOpen(false)
    onNavigate(route)
  }

  return (
    <div className="shell">
      <header className="shell-header">
        <button
          type="button"
          className="shell-brand"
          onClick={() => handleSelectNav(homeRoute)}
        >
          <span className="shell-logo" aria-hidden="true">
            A
          </span>
          <span className="shell-brand-name">AyurPulse</span>
          <span className="shell-demo-badge">{t('app.badge')}</span>
        </button>

        <div className="shell-spacer" />

        <div className="shell-header-right">
          <div className="shell-lang-group" aria-label={t('app.languageLabel')}>
            {APP_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={`shell-lang-btn ${language === lang.code ? 'is-active' : ''}`}
                onClick={() => setLanguage(lang.code)}
                aria-pressed={language === lang.code}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <span className={`shell-role-chip tone-${roleTone}`}>
            {t(ROLE_LABEL_KEYS[role])}
          </span>

          <span className={`shell-avatar tone-${roleTone}`} aria-hidden="true">
            {ROLE_AVATARS[role]}
          </span>
        </div>
      </header>

      {isDemoMode && (
        <div className="shell-preview-bar" role="region" aria-label={t('shell.previewRoleLabel')}>
          <label htmlFor="preview-role-select" style={{ fontWeight: 600 }}>
            {t('shell.previewRoleLabel')}:
          </label>
          <select
            id="preview-role-select"
            className="shell-preview-select"
            value={role}
            onChange={(e) => {
              setMoreOpen(false)
              onRoleChange(e.target.value as UserRole)
            }}
          >
            {ALL_USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {t(ROLE_LABEL_KEYS[r])}
              </option>
            ))}
          </select>
          <span>{t('shell.previewNotice')}</span>
        </div>
      )}

      <div className="shell-body">
        <aside className="shell-sidebar" aria-label={t('app.navLabel')}>
          {navGroups.map((group) => (
            <div key={group.section}>
              <div className="side-section-label">
                {t(SECTION_LABEL_KEYS[group.section])}
              </div>
              {group.items.map((item) => {
                const isActive = activeRoute === item.route
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`side-nav-item ${getToneClass(item.tone)} ${
                      isActive ? 'is-active' : ''
                    }`}
                    onClick={() => handleSelectNav(item.route)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="side-nav-dot" aria-hidden="true" />
                    <span>{t(item.labelKey)}</span>
                    {item.isPlanned && (
                      <span className="side-nav-soon">{t('shell.soonBadge')}</span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </aside>

        <main className="shell-main">
          <div className="shell-main-inner">
            {!isOnline && (
              <div className="offline-banner" role="status">
                {t('shell.offlineBanner')}
              </div>
            )}

            <div className="demo-strip" role="note">
              {t('app.demoBanner')}
            </div>

            {children}
          </div>
        </main>
      </div>

      <footer className="shell-footer">{t('app.footer')}</footer>

      <nav className="shell-bottom-nav" aria-label={t('app.navLabel')}>
        {primaryMobileItems.map((item, idx) => {
          const isActive = activeRoute === item.route
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => handleSelectNav(item.route)}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="bottom-nav-dot" aria-hidden="true">
                {idx + 1}
              </span>
              <span className="bottom-nav-label">{t(item.labelKey)}</span>
            </button>
          )
        })}

        <button
          type="button"
          className={`bottom-nav-btn ${moreOpen ? 'is-active' : ''}`}
          onClick={() => setMoreOpen((prev) => !prev)}
          aria-expanded={moreOpen}
        >
          <span className="bottom-nav-dot" aria-hidden="true">
            +
          </span>
          <span className="bottom-nav-label">{t('nav.more')}</span>
        </button>
      </nav>

      {moreOpen && (
        <div
          className="more-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t('shell.moreTitle')}
          onClick={() => setMoreOpen(false)}
        >
          <div className="more-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="case-header">
              <strong>{t('shell.moreTitle')}</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMoreOpen(false)}
              >
                {t('shell.closeMore')}
              </button>
            </div>

            {navGroups.map((group) => (
              <div key={group.section}>
                <div className="side-section-label">
                  {t(SECTION_LABEL_KEYS[group.section])}
                </div>
                {group.items.map((item) => {
                  const isActive = activeRoute === item.route
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`side-nav-item ${getToneClass(item.tone)} ${
                        isActive ? 'is-active' : ''
                      }`}
                      onClick={() => handleSelectNav(item.route)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="side-nav-dot" aria-hidden="true" />
                      <span>{t(item.labelKey)}</span>
                      {item.isPlanned && (
                        <span className="side-nav-soon">{t('shell.soonBadge')}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

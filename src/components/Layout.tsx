import { ReactNode } from 'react'
import { TranslationKey } from '../i18n/en'
import { APP_LANGUAGES, useTranslation } from '../i18n/useTranslation'
import { ScreenId } from '../types/case'

interface LayoutProps {
  currentScreen: ScreenId
  onNavigate: (screen: ScreenId) => void
  children: ReactNode
}

const NAV_ITEMS: readonly { id: ScreenId; labelKey: TranslationKey }[] = [
  { id: 'landing', labelKey: 'nav.landing' },
  { id: 'form', labelKey: 'nav.form' },
  { id: 'prakriti', labelKey: 'nav.prakriti' },
  { id: 'readings', labelKey: 'nav.readings' },
  { id: 'records', labelKey: 'nav.records' },
  { id: 'doctor', labelKey: 'nav.doctor' },
]

export function Layout({ currentScreen, onNavigate, children }: LayoutProps) {
  const { language, setLanguage, t } = useTranslation()

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-row">
            <button
              type="button"
              className="brand-button"
              onClick={() => onNavigate('landing')}
            >
              <span className="brand-mark" aria-hidden="true">
                A
              </span>
              <span className="brand-title">AyurPulse</span>
            </button>
            <span className="brand-tag">{t('app.badge')}</span>
          </div>

          <div className="header-controls">
            <nav className="nav-bar" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = currentScreen === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-btn${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.id)}
                  >
                    {t(item.labelKey)}
                  </button>
                )
              })}
            </nav>

            <div
              className="lang-switcher"
              role="group"
              aria-label={t('app.languageLabel')}
            >
              {APP_LANGUAGES.map((item) => {
                const isActive = language === item.code
                return (
                  <button
                    key={item.code}
                    type="button"
                    className={`lang-btn${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setLanguage(item.code)}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>

      <div className="demo-strip" role="note">
        {t('app.demoBanner')}
      </div>

      <main className="main-content">{children}</main>

      <footer className="app-footer">{t('app.footer')}</footer>
    </div>
  )
}

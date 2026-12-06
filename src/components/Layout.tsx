import { ReactNode } from 'react'
import { ScreenId } from '../types/case'

interface LayoutProps {
  currentScreen: ScreenId
  onNavigate: (screen: ScreenId) => void
  children: ReactNode
}

const NAV_ITEMS: readonly { id: ScreenId; label: string }[] = [
  { id: 'landing', label: 'Landing' },
  { id: 'form', label: 'Patient Form' },
  { id: 'records', label: 'My Records' },
  { id: 'doctor', label: 'Doctor Dashboard' },
]

export function Layout({ currentScreen, onNavigate, children }: LayoutProps) {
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
            <span className="brand-tag">Practice demo</span>
          </div>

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
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <div className="demo-strip" role="note">
        Simulation prototype: use made-up data only. No diagnosis or medicine
        suggestions are provided.
      </div>

      <main className="main-content">{children}</main>

      <footer className="app-footer">
        AyurPulse Prototype &bull; Made-up demo data only &bull; Not for real
        clinical decisions
      </footer>
    </div>
  )
}

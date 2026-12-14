import { useLayoutEffect } from 'react'
import { Link } from 'react-router'
import { HistoryControls } from '../components/HistoryControls'
import { Osku } from '../components/Osku'
import { useI18n } from '../i18n/context'

export function Home() {
  const { lang, setLang, t } = useI18n()

  // Don't carry the history panel's scroll position into the next page.
  useLayoutEffect(() => {
    return () => {
      document.documentElement.scrollTop = 0
    }
  }, [])

  return (
    <main className="page home">
      <header className="home-header">
        <h1>{t.appName}</h1>
        <div className="language" role="group" aria-label={t.language.label}>
          {(['fi', 'en'] as const).map((code) => (
            <button
              key={code}
              type="button"
              className="pill"
              lang={code}
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
            >
              {t.language[code].short}
              <span className="sr-only"> {t.language[code].name}</span>
            </button>
          ))}
        </div>
      </header>
      <div className="hero">
        <Osku size="lg" />
        <p className="bubble">{t.home.oskuSays}</p>
      </div>
      <Link className="button" to="/play?mode=daily">
        {t.home.daily}
      </Link>
      <Link className="button button--secondary" to="/modes">
        {t.home.choose}
      </Link>
      <HistoryControls />
    </main>
  )
}

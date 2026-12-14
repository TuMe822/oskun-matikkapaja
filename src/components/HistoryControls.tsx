import { useId, useLayoutEffect, useRef, useState } from 'react'
import { clearHistory, HISTORY_LIMIT } from '../history'
import { useI18n } from '../i18n/context'
import { format } from '../i18n/format'

type State = 'closed' | 'open' | 'confirm' | 'cleared' | 'failed'

export function HistoryControls() {
  const { t } = useI18n()
  const [state, setState] = useState<State>('closed')
  const expanded = state === 'open' || state === 'confirm'
  const toggle = useRef<HTMLButtonElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const descriptionId = useId()
  const questionId = useId()

  // On a small phone the toggle can be the last visible item.
  useLayoutEffect(() => {
    if (state !== 'closed') controls.current?.scrollIntoView?.({ block: 'nearest' })
  }, [state])

  const close = (next: 'closed' | 'cleared' | 'failed') => {
    setState(next)
    toggle.current?.focus()
  }

  return (
    <div className="history" ref={controls}>
      <button
        ref={toggle}
        type="button"
        className="pill"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setState(expanded ? 'closed' : 'open')}
      >
        {t.history.title}
      </button>
      <div id={panelId} className="card" hidden={!expanded}>
        <p id={descriptionId}>{format(t.history.description, { n: HISTORY_LIMIT })}</p>
        {state === 'confirm' && <p id={questionId}>{t.history.question}</p>}
        <div className="history-actions">
          {state === 'open' && (
            <button
              type="button"
              className="button button--secondary"
              aria-describedby={descriptionId}
              onClick={() => setState('confirm')}
            >
              {t.history.clear}
            </button>
          )}
          {state === 'confirm' && (
            <>
              <button type="button" autoFocus aria-describedby={questionId} onClick={() => close('closed')}>
                {t.history.cancel}
              </button>
              <button
                type="button"
                className="button button--secondary"
                aria-describedby={questionId}
                onClick={() => close(clearHistory() ? 'cleared' : 'failed')}
              >
                {t.history.confirm}
              </button>
            </>
          )}
        </div>
      </div>
      <div role="status">{(state === 'cleared' || state === 'failed') && t.history[state]}</div>
    </div>
  )
}

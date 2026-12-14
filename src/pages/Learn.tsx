import { useId, useLayoutEffect, useState } from 'react'
import { Link } from 'react-router'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { Icon } from '../components/Icon'
import { Osku } from '../components/Osku'
import { hintText } from '../components/hintText'
import { createOrderedPicker, createProblem, hintFor, MAX_FACTOR, type Problem } from '../engine'
import { useI18n } from '../i18n/context'
import type { Messages } from '../i18n/fi'
import { format } from '../i18n/format'
import { Practice } from './Practice'
import './Learn.css'

const FACTORS = Array.from({ length: MAX_FACTOR }, (_, i) => i + 1)
const METHODS = ['groups', 'sum', 'jumps', 'neighbour', 'swap', 'story'] as const
type Method = (typeof METHODS)[number]

function DotGroups({ a, b }: Problem) {
  return (
    <div className="learn-groups" aria-hidden="true">
      {Array.from({ length: a }, (_, group) => (
        <span key={group} className="learn-group">
          {Array.from({ length: b }, (_, dot) => <span key={dot} />)}
        </span>
      ))}
    </div>
  )
}

function explain(t: Messages, method: Method, problem: Problem) {
  const { a, b, answer } = problem
  const values = { a, b, answer }
  const text = t.learn
  switch (method) {
    case 'groups': {
      const dots = b === 1 ? text.singleDot : format(text.dots, { b })
      return {
        message: format(a === 1 ? text.group : text.groups, { a, dots }),
        detail: <DotGroups {...problem} />,
      }
    }
    case 'sum': {
      const terms = a === 1 ? [0, b] : hintFor(problem, 1).terms
      return {
        message: format(a === 1 ? text.once : text.sum, values),
        detail: format(text.addition, { terms: terms.join(text.plus), answer }),
      }
    }
    case 'jumps':
      return {
        message: format(a === 1 ? text.oneJump : text.jumps, values),
        detail: [0, ...hintFor(problem, 3).steps, answer].join(text.jumpSeparator),
      }
    case 'neighbour': {
      const hint = hintFor(problem, 2)
      return {
        message: hintText(t, problem, hint),
        detail: format(text[hint.adjust], { p: hint.product, b, answer }),
      }
    }
    case 'swap':
      return {
        message: a === b ? text.square : text.swap,
        detail: format(text.equation, { a: b, b: a, answer }),
      }
    case 'story':
      return {
        message: format(a === 1 ? text.day : text.story, values),
        detail: format(text.distance, values),
      }
  }
}

export function Learn({ table }: { table: number }) {
  const { t } = useI18n()
  const [factor, setFactor] = useState(3)
  const [method, setMethod] = useState<Method>('groups')
  const [trying, setTrying] = useState(false)
  const methodsId = useId()

  // The sticky start button can be tapped far below the first equation.
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0
  }, [trying])

  // Start measuring attempts only once the child leaves the worked examples.
  if (trying) {
    return (
      <Practice
        mode="learn"
        plan={{ tables: [table], count: MAX_FACTOR }}
        createPicker={createOrderedPicker}
        onAgain={() => setTrying(false)}
        againLabel={t.learn.examples}
      />
    )
  }

  const problem = createProblem(factor, table)
  const { message, detail } = explain(t, method, problem)
  return (
    <main className="page learn">
      <header className="page-header">
        <Link className="icon-button" to="/" aria-label={t.play.quit}>
          <Icon name="close" />
        </Link>
        <h1>{t.modes.learn.name}</h1>
        <span className="muted">{format(t.play.tableValue, { n: table })}</span>
      </header>

      <ChoiceGroup
        label={format(t.learn.factor, { b: table })}
        values={FACTORS}
        selected={factor}
        onSelect={setFactor}
      />
      <section className="options">
        <h2 id={methodsId}>{t.learn.choose}</h2>
        <div className="learn-methods" role="group" aria-labelledby={methodsId}>
          {METHODS.map((id) => (
            <button key={id} type="button" className="pill" aria-pressed={method === id} onClick={() => setMethod(id)}>
              {t.learn.methods[id]}
            </button>
          ))}
        </div>
      </section>

      <div className="card learn-example" aria-live="polite" aria-atomic="true">
        <h2>{format(t.learn.equation, { ...problem })}</h2>
        <div className="coach">
          <Osku size="sm" />
          <p className="bubble">{message}</p>
        </div>
        <div className="learn-detail">{detail}</div>
      </div>

      <div className="action-bar">
        <button type="button" onClick={() => setTrying(true)}>
          {format(t.learn.try, { n: MAX_FACTOR })}
        </button>
      </div>
    </main>
  )
}

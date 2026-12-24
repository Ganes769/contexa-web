import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown, CircleDot, FileCode2, GitCommitHorizontal, GitPullRequest, LoaderCircle } from 'lucide-react'
import { repo, scenarios, sources, type SourceKind } from './demoData'
import { ease, Logo } from './ui'

const icons: Record<SourceKind, typeof GitPullRequest> = {
  pr: GitPullRequest,
  issue: CircleDot,
  commit: GitCommitHorizontal,
  file: FileCode2,
}
const kindLabel: Record<SourceKind, string> = { pr: 'Pull request', issue: 'Issue', commit: 'Commit', file: 'File' }

const STEP_MS = 520

export default function Demo() {
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root, { once: true, margin: '0px 0px -120px' })
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState(0) // completed steps; steps.length + 1 = answer shown
  const [focus, setFocus] = useState<string | null>(null)
  const scenario = scenarios[index]
  const done = phase > scenario.steps.length

  useEffect(() => {
    if (!inView) return
    if (reduced) { setPhase(scenario.steps.length + 1); return }
    if (done) return
    const timer = window.setTimeout(() => setPhase(p => p + 1), phase === 0 ? 350 : STEP_MS)
    return () => clearTimeout(timer)
  }, [inView, reduced, phase, done, scenario.steps.length])

  function choose(i: number) {
    if (i === index) return
    setIndex(i)
    setPhase(0)
    setFocus(null)
  }

  const number = (id: string) => scenario.sources.indexOf(id) + 1

  return (
    <div className="cx-demo" ref={root}>
      <div className="cx-demo-bar">
        <span className="cx-lights" aria-hidden="true"><i /><i /><i /></span>
        <span className="cx-repo">
          <Logo name="github" size={14} />
          {repo}
          <ChevronDown size={14} aria-hidden="true" />
        </span>
        <span className="cx-demo-note">Illustrative data</span>
      </div>

      <div className="cx-demo-body">
        <div className="cx-questions" role="tablist" aria-label="Example questions">
          <p className="cx-questions-label" id="questions-label">Ask about this repository</p>
          {scenarios.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              id={`q-${s.id}`}
              aria-selected={i === index}
              aria-controls="demo-panel"
              className="cx-question"
              onClick={() => choose(i)}
            >
              {s.question}
            </button>
          ))}
        </div>

        <div className="cx-chat" id="demo-panel" role="tabpanel" aria-labelledby={`q-${scenario.id}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={scenario.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease }}
            >
              <div className="cx-msg-user">{scenario.question}</div>

              <div className="cx-call" aria-label="Tool call">
                <span className="cx-call-name">explain_context</span>
                <code>
                  <span className="tok-k">query</span>: <span className="tok-s">"{scenario.query}"</span>,{' '}
                  <span className="tok-k">repo</span>: <span className="tok-s">"{repo}"</span>
                </code>
              </div>

              <ol className="cx-steps" aria-label="Retrieval progress">
                {scenario.steps.map((step, i) => {
                  const state = i < phase ? 'done' : i === phase ? 'active' : 'waiting'
                  return (
                    <li key={step} data-state={state}>
                      {state === 'done' ? <Check size={13} /> : state === 'active' ? <LoaderCircle size={13} className="cx-spin" /> : <span className="cx-dot" />}
                      {step}
                    </li>
                  )
                })}
              </ol>

              <div className="cx-answer" aria-live="polite">
                {done && scenario.answer.map((part, i) => (
                  <motion.div
                    key={part.heading}
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease, delay: i * 0.12 }}
                  >
                    <h4>{part.heading}</h4>
                    <p>
                      {part.body.map((seg, j) => typeof seg === 'string' ? seg : (
                        <button
                          key={j}
                          type="button"
                          className="cx-cite"
                          data-on={focus === seg.cite}
                          aria-label={`Source ${number(seg.cite)}: ${sources[seg.cite].ref}`}
                          onMouseEnter={() => setFocus(seg.cite)}
                          onMouseLeave={() => setFocus(null)}
                          onFocus={() => setFocus(seg.cite)}
                          onBlur={() => setFocus(null)}
                        >
                          {number(seg.cite)}
                        </button>
                      ))}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="cx-context" aria-label="Retrieved context">
          <p className="cx-context-label">Context <span>{done ? scenario.sources.length : 0} sources</span></p>
          <ul>
            {scenario.sources.map((id, i) => {
              const s = sources[id]
              const Icon = icons[s.kind]
              const shown = reduced || phase > Math.min(i, scenario.steps.length - 1)
              return (
                <motion.li
                  key={`${scenario.id}-${id}`}
                  data-on={focus === id}
                  initial={false}
                  animate={{ opacity: shown ? 1 : 0.18 }}
                  transition={{ duration: 0.3 }}
                  onMouseEnter={() => setFocus(id)}
                  onMouseLeave={() => setFocus(null)}
                >
                  <span className="cx-src-num">{i + 1}</span>
                  <div>
                    <p className="cx-src-ref"><Icon size={13} aria-label={kindLabel[s.kind]} />{s.ref}</p>
                    <p className="cx-src-title">{s.title}</p>
                    <p className="cx-src-meta">{s.meta}</p>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        </aside>
      </div>
    </div>
  )
}

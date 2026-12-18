import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const tools = [
  { name: 'GitHub', detail: 'Pull requests connect changes in the code to review comments and linked issues.' },
  { name: 'Slack', detail: 'Threads capture the trade-offs and decisions that never made it into the code.' },
  { name: 'Linear', detail: 'Linear issues add the original requirements, dependencies, and status of each change.' },
  { name: 'Jira', detail: 'Jira tickets surface blockers, acceptance criteria, and the teams responsible for them.' },
]

export default function Integrations() {
  const [selected, setSelected] = useState(0)
  const reduced = useReducedMotion()

  return (
    <>
      <div className="section-title">
        <span className="eyebrow">Integrations</span>
        <h2>Four tools. One MCP server.</h2>
      </div>
      <div className="network mx-auto">
        <svg viewBox="0 0 800 220" preserveAspectRatio="none" aria-hidden="true">
          {tools.map(({ name }, i) => (
            <g key={name} className={selected === i ? 'active' : ''}
              transform={`translate(${i > 1 ? 800 : 0} ${i % 2 ? 220 : 0}) scale(${i > 1 ? -1 : 1} ${i % 2 ? -1 : 1})`}>
              <path d="M80 36 H210 C278 36 257 110 323 110 H400" />
              {selected === i && !reduced && (
                <motion.path className="network-pulse" d="M80 36 H210 C278 36 257 110 323 110 H400"
                  initial={{ strokeDashoffset: 0 }} whileInView={{ strokeDashoffset: -340 }}
                  transition={{ duration: .38, ease: 'easeOut' }} />
              )}
            </g>
          ))}
        </svg>
        {tools.map(({ name }, i) => (
          <button key={name} className="integration" aria-pressed={selected === i} onClick={() => setSelected(i)}>
            <img src={`/logos/${name.toLowerCase()}.svg`} alt="" className={`logo-${name.toLowerCase()}`} />
            {name}
          </button>
        ))}
        <div className="hub">
          <img src="/contexa.svg" alt="Contexa" className="brand-mark" width="41" />
          <span>MCP</span>
        </div>
      </div>
      <p className="integration-description" aria-live="polite">{tools[selected].detail}</p>
    </>
  )
}

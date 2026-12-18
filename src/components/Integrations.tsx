import { useState } from 'react'
import './Integrations.css'

const tools = [
  { name: 'GitHub', type: 'Pull requests', detail: 'Trace a code change to the pull request, review comments, and linked issues that explain it.' },
  { name: 'Slack', type: 'Discussions', detail: 'Find the thread where the team weighed the trade-offs and agreed on a decision.' },
  { name: 'Linear', type: 'Project issues', detail: 'See the original requirements, dependencies, and status of the issue behind a change.' },
  { name: 'Jira', type: 'Tickets', detail: 'Check acceptance criteria, unresolved blockers, and which team owns the next step.' },
]

const connection = 'M90 72 H130 C230 72 180 185 282 185 H300'

export default function Integrations() {
  const [selected, setSelected] = useState(0)
  const tool = tools[selected]
  return (
    <>
      <div className="section-title">
        <span className="eyebrow">Integrations</span>
        <h2>Four tools.<br /><span className="accent-text">One MCP server.</span></h2>
        <p>Pick a tool to see what it adds to an answer.</p>
      </div>
      <div className="network" role="group" aria-label="Explore source integrations">
        <div className="orbits" aria-hidden="true"><i /><i /><i /></div>
        <svg viewBox="0 0 600 370" preserveAspectRatio="none" aria-hidden="true">
          {tools.map(({ name }, i) => (
            <g key={name} className={selected === i ? 'active' : ''}
              transform={`translate(${i % 2 ? 600 : 0} ${i > 1 ? 370 : 0}) scale(${i % 2 ? -1 : 1} ${i > 1 ? -1 : 1})`}>
              <path d={connection} />
              <path className="network-pulse" d={connection} pathLength="100" />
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
          <img key={selected} src="/contexa.svg" alt="Contexa" width="44" />
          <span>MCP</span>
        </div>
      </div>
      <div className="integration-description" aria-live="polite">
        <div key={selected}>
          <h3><img src={`/logos/${tool.name.toLowerCase()}.svg`} alt="" width="21" />{tool.name}<span>{tool.type}</span></h3>
          <p>{tool.detail}</p>
        </div>
      </div>
    </>
  )
}

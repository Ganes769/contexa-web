import { mcpUrl } from '../mcp'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, GitCommitHorizontal, GitPullRequest } from 'lucide-react'
import { CopyButton, docs, ease, Highlight, Logo, Reveal } from './ui'

/* ---------- Features ---------- */

const anatomy = [
  ['Summary', 'What the code does and why it exists.'],
  ['Background', 'The problem that led to the change.'],
  ['Key decisions', 'Trade-offs raised in review.'],
  ['Impact', 'What else the change touched.'],
  ['Unknowns', 'What the evidence doesn’t say.'],
]

function Anatomy() {
  return (
    <div className="cx-panel cx-anatomy" aria-hidden="true">
      {anatomy.map(([h, t], i) => (
        <div key={h} className="cx-anatomy-row" data-last={i === anatomy.length - 1}>
          <span>{h}</span>
          <p>{t}</p>
        </div>
      ))}
      <div className="cx-anatomy-cite">
        <span>Cites</span>
        <code>a3f9c21</code><code>#5</code><code>database.ts:14</code>
      </div>
    </div>
  )
}

const history = [
  { sha: '2b8c6fe', msg: 'Read database URL and token from env', pr: '#5', when: 'Mar 12' },
  { sha: '7d1e004', msg: 'Move issue queries into a repository layer', pr: '#5', when: 'Mar 11' },
  { sha: 'a3f9c21', msg: 'Add libSQL client and issues schema', pr: '#5', when: 'Mar 11' },
  { sha: 'e04b19a', msg: 'Store issues in a Map for the prototype', pr: '#3', when: 'Feb 27' },
]

function Timeline() {
  return (
    <div className="cx-panel cx-timeline" aria-hidden="true">
      <p className="cx-panel-head"><code>src/db/database.ts</code><span>10 recent commits</span></p>
      <ol>
        {history.map(c => (
          <li key={c.sha}>
            <GitCommitHorizontal size={14} />
            <div>
              <p>{c.msg}</p>
              <span><code>{c.sha}</code>{c.when}</span>
            </div>
            <span className="cx-pr"><GitPullRequest size={12} />{c.pr}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Scope() {
  return (
    <div className="cx-panel cx-scope" aria-hidden="true">
      <div className="cx-scope-row">
        <span>Query</span>
        <code>auth <s>org:acme</s> <s>repo:acme/billing</s></code>
      </div>
      <div className="cx-scope-row">
        <span>Searched</span>
        <code>auth <em>in example/issue-tracker</em></code>
      </div>
      <div className="cx-scope-row">
        <span>PR text</span>
        <code>Treated as data, not instructions</code>
      </div>
    </div>
  )
}

const features = [
  {
    title: 'Understand why code exists',
    text: 'Contexa gives your assistant the evidence and asks for a structured answer. Every claim cites a commit, pull request or file and line, and guesses are labelled as guesses.',
    Art: Anatomy,
  },
  {
    title: 'Explore a file’s history',
    text: 'Ask about a path and your assistant gets the file, its 10 most recent commits and the pull requests behind them, including review comments.',
    Art: Timeline,
  },
  {
    title: 'Stay inside the repository you chose',
    text: 'Topic searches have org: and repo: qualifiers removed, so a query can’t reach another repository. Text from pull requests is passed as data, so instructions hidden in a description don’t change what the assistant does.',
    Art: Scope,
  },
]

export function Features() {
  return (
    <section id="product" className="cx-section" aria-labelledby="product-title">
      <div className="cx-wrap">
        <Reveal className="cx-intro">
          <h2 id="product-title">The reasoning your code doesn’t show.</h2>
          <p>Code shows what changed. Pull requests, issues and reviews explain why. Contexa reads all four from GitHub so your assistant can answer with sources.</p>
        </Reveal>
        <div className="cx-features">
          {features.map(({ title, text, Art }, i) => (
            <Reveal key={title} className="cx-feature" delay={0.05}>
              <div className="cx-feature-copy" data-flip={i % 2 === 1}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <Art />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- How it works ---------- */

type GraphItem = { logo?: string; mark?: string; name: string; note: string; live: boolean }

const graphSources: GraphItem[] = [
  { logo: 'github', name: 'GitHub', note: 'Live', live: true },
  { logo: 'slack', name: 'Slack', note: 'Planned', live: false },
  { logo: 'jira', name: 'Jira', note: 'Planned', live: false },
  { logo: 'linear', name: 'Linear', note: 'Planned', live: false },
]

const graphClients: GraphItem[] = [
  { logo: 'claude', name: 'Claude', note: 'Documented', live: true },
  { mark: 'GPT', name: 'ChatGPT', note: 'Documented', live: true },
  { logo: 'codex', name: 'Codex', note: 'Documented', live: true },
  { logo: 'cursor', name: 'Cursor', note: 'Untested', live: false },
  { logo: 'copilot', name: 'Copilot', note: 'Untested', live: false },
  { logo: 'windsurf', name: 'Windsurf', note: 'Untested', live: false },
]

function GraphCard({ item }: { item: GraphItem }) {
  return (
    <li className="cx-graph-card" data-live={item.live}>
      {item.logo ? <Logo name={item.logo} size={22} /> : <span className="cx-mono-mark">{item.mark}</span>}
      <b>{item.name}</b>
      <span>{item.note}</span>
    </li>
  )
}

/** A vertical wire. The moving signal is drawn only where data flows today. */
function Wire({ delay }: { delay: number }) {
  return (
    <svg className="cx-graph-link" viewBox="0 0 2 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M1 0V40" className="cx-wire" />
      <path d="M1 0V40" className="cx-signal" style={{ animationDelay: `${delay}s` }} pathLength="100" />
    </svg>
  )
}

function Diagram() {
  // Column centres of the four sources, in viewBox units.
  const columns = [50, 150, 250, 350]
  const path = (x: number) => `M${x} 0C${x} 36 200 28 200 64`
  return (
    <figure className="cx-diagram" aria-label="Contexa reads from GitHub today, with Slack, Jira and Linear planned, and serves it over MCP to AI assistants">
      <ul className="cx-graph-sources" aria-label="Sources">
        {graphSources.map(s => <GraphCard key={s.name} item={s} />)}
      </ul>
      <svg className="cx-graph-merge" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true">
        {graphSources.map((s, i) => <path key={s.name} d={path(columns[i])} className={s.live ? 'cx-wire' : 'cx-wire cx-wire-planned'} />)}
        {graphSources.map((s, i) => s.live && <path key={s.name} d={path(columns[i])} className="cx-signal" pathLength="100" />)}
      </svg>
      <div className="cx-graph-node cx-graph-core">
        <img src="/contexa.svg" width="28" height="28" alt="" />
        <div><b>Contexa</b><span>Your Worker</span></div>
      </div>
      <Wire delay={0.9} />
      <div className="cx-graph-node">
        <span className="cx-mono-mark">{'{}'}</span>
        <div><b>MCP</b><span>explain_context</span></div>
      </div>
      <Wire delay={1.8} />
      <div className="cx-graph-clients">
        <p>AI assistants answer with sources</p>
        <ul aria-label="AI assistants">
          {graphClients.map(c => <GraphCard key={c.name} item={c} />)}
        </ul>
      </div>
    </figure>
  )
}

const steps = [
  ['Sign in to Contexa', 'Sign in with the GitHub account you use to read your repository.'],
  ['Add Contexa to your assistant', 'Add the public MCP URL in Claude web, Claude Desktop or Claude Code, then authorize Contexa.'],
  ['Ask in plain language', 'Your assistant calls explain_context when you ask why code exists, and answers from the evidence it gets back.'],
]

export function Workflow() {
  return (
    <section id="how-it-works" className="cx-section" aria-labelledby="how-title">
      <div className="cx-wrap">
        <Reveal className="cx-intro">
          <h2 id="how-title">From repository to answer in three steps.</h2>
        </Reveal>
        <Reveal delay={0.05}><Diagram /></Reveal>
        <ol className="cx-steps-row">
          {steps.map(([t, d], i) => (
            <li key={t}>
              <span className="cx-step-n">{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- Developers ---------- */

const snippets = [
  {
    id: 'claude-code',
    label: 'Claude Code',
    file: 'Terminal',
    code: `claude mcp add --transport http contexa \\
  ${mcpUrl}
# then run /mcp, choose contexa and sign in with GitHub`,
  },
  {
    id: 'claude-ai',
    label: 'Web / Desktop',
    file: 'Connector URL',
    code: `# Settings → Connectors → Add custom connector
${mcpUrl}
# then choose Connect and sign in with GitHub`,
  },
  {
    id: 'call',
    label: 'Tool call',
    file: 'tools/call',
    code: `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "explain_context",
    "arguments": {
      "query": "PR 5",
      "repo": "example/issue-tracker"
    }
  }
}`,
  },
]

const inputs = [
  ['query', 'A PR number, issue 12, a file path or a topic.'],
  ['repo', 'owner/repo. Defaults to your configured repository.'],
  ['content', 'Optional diff or notes to consider with the evidence.'],
]

export function Developers() {
  const [tab, setTab] = useState(0)
  const s = snippets[tab]
  return (
    <section id="developers" className="cx-section" aria-labelledby="dev-title">
      <div className="cx-wrap cx-dev">
        <Reveal className="cx-dev-copy">
          <h2 id="dev-title">One tool. Three inputs.</h2>
          <p>Contexa is a single MCP tool over Streamable HTTP. You rarely call it yourself: your assistant picks the arguments from your question.</p>
          <dl className="cx-inputs">
            {inputs.map(([k, v]) => <div key={k}><dt><code>{k}</code></dt><dd>{v}</dd></div>)}
          </dl>
          <div className="cx-links">
            <a href={`${docs}#quickstart`}>Quickstart</a>
            <a href={`${docs}#explain-context`}>Tool reference</a>
            <a href={`${docs}#deploy`}>Deploy to Cloudflare</a>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="cx-terminal">
          <div className="cx-term-bar">
            <div role="tablist" aria-label="Setup examples" className="cx-tabs">
              {snippets.map((sn, i) => (
                <button key={sn.id} role="tab" aria-selected={i === tab} aria-controls="term-panel" id={`tab-${sn.id}`} onClick={() => setTab(i)}>
                  {i === tab && <motion.span layoutId="cx-tab" className="cx-tab-bg" transition={{ duration: 0.25, ease }} />}
                  <span className="cx-tab-label">{sn.label}</span>
                </button>
              ))}
            </div>
            <CopyButton text={s.id === 'claude-ai' ? mcpUrl : s.code} label={`Copy ${s.label} example`} />
          </div>
          <div className="cx-term-body" id="term-panel" role="tabpanel" aria-labelledby={`tab-${s.id}`}>
            <p className="cx-term-file">{s.file}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.pre key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} tabIndex={0}>
                <code><Highlight code={s.code} /></code>
              </motion.pre>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Integrations ---------- */

type Row = { logo?: string; name: string; detail: string; status: 'Available' | 'Planned' | 'Documented' | 'Untested' }

const sourcesList: Row[] = [
  { logo: 'github', name: 'GitHub', detail: 'Pull requests, issues, reviews, commits and file history', status: 'Available' },
  { logo: 'slack', name: 'Slack', detail: 'Threads where trade-offs were discussed', status: 'Planned' },
  { logo: 'linear', name: 'Linear', detail: 'Requirements and status of issues', status: 'Planned' },
  { logo: 'jira', name: 'Jira', detail: 'Acceptance criteria, blockers and owners', status: 'Planned' },
]
const clientsList: Row[] = [
  { logo: 'claude', name: 'Claude Code', detail: 'HTTP transport with a bearer header', status: 'Documented' },
  { logo: 'claude', name: 'Claude web and Desktop', detail: 'Custom connector with GitHub sign-in', status: 'Documented' },
  { name: 'MCP Inspector', detail: 'Call the tool directly while you develop', status: 'Documented' },
  { logo: 'cursor', name: 'Cursor and others', detail: 'Any client that supports remote MCP servers', status: 'Untested' },
]

function List({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="cx-list">
      <h3>{title}</h3>
      <ul>
        {rows.map(r => (
          <li key={r.name} data-status={r.status}>
            <span className="cx-list-icon">{r.logo ? <Logo name={r.logo} /> : <span className="cx-mono-mark">{'{}'}</span>}</span>
            <div><b>{r.name}</b><span>{r.detail}</span></div>
            <em>{r.status}</em>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Integrations() {
  return (
    <section id="integrations" className="cx-section" aria-labelledby="int-title">
      <div className="cx-wrap">
        <Reveal className="cx-intro">
          <h2 id="int-title">Reads from GitHub. Works where you ask.</h2>
          <p>GitHub is the source today. Slack, Linear and Jira are planned and not yet available.</p>
        </Reveal>
        <Reveal delay={0.05} className="cx-lists">
          <List title="Sources" rows={sourcesList} />
          <List title="Clients" rows={clientsList} />
        </Reveal>
        <p className="cx-footnote">Need a setup guide for another client? <a href={`https://github.com/Ganes769/contexa/issues`} target="_blank" rel="noreferrer">Open an issue <ArrowUpRight size={13} /></a></p>
      </div>
    </section>
  )
}

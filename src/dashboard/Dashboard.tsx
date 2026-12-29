import { useCallback, useEffect, useState } from 'react'
import { ChevronsUpDown, Lock, Plug } from 'lucide-react'
import { installUrl, signInUrl, useSession, type GitHubUser } from '../auth'
import Account from '../home/Account'
import SetupGuide from '../home/SetupGuide'
import { docs, Logo } from '../home/ui'
import { ApiError, disconnectJira, getDashboard, timeAgo, type DashboardData, type Repository } from './api'
import RepositoryView, { Skeleton } from './RepositoryView'
import '../home/home.css'
import './dashboard.css'

type Load = { status: 'loading' } | { status: 'failed'; code: number } | { status: 'ready'; data: DashboardData }

const REPO_NAME = /^[\w.-]+\/[\w.-]+$/
const STORED = 'contexa:repository'

// The address holds the selected repository, so a link or reload opens the same one.
const repoInAddress = () => {
  const name = new URLSearchParams(window.location.search).get('repo') ?? ''
  return REPO_NAME.test(name) ? name : ''
}
const stored = () => {
  try { return localStorage.getItem(STORED) ?? '' } catch { return '' }
}

function Clients({ clients, connect }: { clients: DashboardData['clients']; connect: () => void }) {
  if (clients === null) return <p className="db-empty">Couldn’t load your connected apps. Refresh to try again.</p>
  return (
    <>
      {clients.length ? (
        <ul className="db-rows">
          {clients.map(client => (
            <li key={client.name}>
              <span className="db-mark">
                {/claude/i.test(client.name) ? <Logo name="claude" size={16} />
                  : /codex/i.test(client.name) ? <Logo name="codex" size={16} />
                  : /chatgpt|openai/i.test(client.name) ? <Logo name="openai" size={16} />
                  : /cursor/i.test(client.name) ? <Logo name="cursor" size={16} />
                  : <Plug size={15} aria-hidden="true" />}
              </span>
              <div><b>{client.name}</b><p>Connected {timeAgo(client.connected_at * 1000)}</p></div>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div className="db-assistants" aria-hidden="true">
            {['claude', 'openai', 'codex'].map(name => <span key={name} className="db-mark"><Logo name={name} /></span>)}
          </div>
          <p className="db-empty">None yet. Connect Claude, ChatGPT or Codex, and it can explain your code using this same history.</p>
        </>
      )}
      <button type="button" className={`cx-btn cx-btn-sm db-wide ${clients.length ? 'cx-btn-ghost' : 'cx-btn-primary'}`} onClick={connect}>
        {clients.length ? 'Connect another assistant' : 'Connect an assistant'}
      </button>
    </>
  )
}

function Jira({ jira }: { jira: NonNullable<DashboardData['jira']> | null }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed' | 'removed'>('idle')
  if (jira === null) return <p className="db-empty">Couldn’t check your Jira connection. Refresh to try again.</p>
  if (!jira.configured) return <p className="db-empty">Jira isn’t set up on this server yet.</p>

  if (!jira.connected || state === 'removed') {
    return (
      <>
        <p className="db-empty">Not connected. Connect Jira to see the ticket behind a branch or pull request.</p>
        <a className="cx-btn cx-btn-primary cx-btn-sm db-wide" href="/auth/jira">Connect Jira</a>
      </>
    )
  }

  async function disconnect() {
    setState('busy')
    try {
      await disconnectJira()
      setState('removed')
    } catch {
      setState('failed')
    }
  }

  return (
    <>
      <ul className="db-rows">
        <li>
          <span className="db-mark"><Logo name="jira" /></span>
          <div>
            <b>Connected</b>
            {jira.site_url && <p><a href={jira.site_url} target="_blank" rel="noreferrer">{jira.site_url.replace(/^https:\/\//, '')}</a></p>}
          </div>
        </li>
      </ul>
      {state === 'failed' && <p className="db-empty" role="alert">Couldn’t disconnect. Try again.</p>}
      <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm db-wide" onClick={disconnect} disabled={state === 'busy'}>
        {state === 'busy' ? 'Disconnecting…' : 'Disconnect'}
      </button>
    </>
  )
}

// One group per organization, plus one for personal repositories. An older Worker sends
// neither field, so everything stays in a single group without a heading.
function byAccount(repos: Repository[]) {
  const groups = new Map<string, Repository[]>()
  for (const repo of repos) {
    const label = repo.org?.name ?? (repo.source === 'personal' ? 'Personal' : '')
    const group = groups.get(label)
    if (group) group.push(repo)
    else groups.set(label, [repo])
  }
  return [...groups]
}

function Repositories({ repositories, selected, pick }: {
  repositories: DashboardData['repositories'] | null
  selected: string
  pick: (name: string) => void
}) {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const items = repositories?.items ?? []
  const term = search.trim()
  const shown = items.filter(repo => repo.name.toLowerCase().includes(term.toLowerCase()))
  const groups = byAccount(shown)
  // Any other repository the user can read, public ones included, opens by its full name.
  const other = REPO_NAME.test(term) && !items.some(repo => repo.name.toLowerCase() === term.toLowerCase()) ? term : ''

  function choose(name: string) {
    pick(name)
    setSearch('')
    setOpen(false)
  }

  return (
    <section className="db-card db-picker" aria-labelledby="db-repos-title" data-open={open}>
      <div className="db-card-head">
        <h2 id="db-repos-title">Repositories</h2>
        {!!repositories?.total && <span>{repositories.total}</span>}
      </div>
      <button type="button" className="db-picker-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{selected || 'Choose a repository'}</span><ChevronsUpDown size={15} aria-hidden="true" />
      </button>
      <div className="db-picker-body">
        <form onSubmit={e => { e.preventDefault(); const name = other || groups[0]?.[1][0].name; if (name) choose(name) }}>
          <input
            className="db-search" type="search" value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Find a repository, or type owner/repo" placeholder="Find or type owner/repo"
            autoComplete="off" autoCapitalize="none" spellCheck={false}
          />
        </form>
        <div className="db-repo-list">
          {groups.map(([label, repos]) => (
            <section key={label}>
              {label && <h3>{label}</h3>}
              <ul>
                {repos.map(repo => (
                  <li key={repo.name}>
                    <button type="button" aria-current={repo.name === selected || undefined} onClick={() => choose(repo.name)}>
                      <b>
                        {repo.name}
                        {repo.private && <><Lock size={12} aria-hidden="true" /><span className="sr-only">(private)</span></>}
                      </b>
                      <small>{[repo.language, repo.pushed_at && `pushed ${timeAgo(repo.pushed_at)}`].filter(Boolean).join(', ')}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {other && <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm db-wide" onClick={() => choose(other)}>Open {other}</button>}
        {!other && !!term && !shown.length && <p className="db-empty">No match. Type the full owner/repo to open another one.</p>}
        {repositories && repositories.total > items.length && <p className="db-foot">Listing {items.length} of {repositories.total}. Type owner/repo for the others.</p>}
        {repositories?.manage_url && (
          <p className="db-foot"><a href={repositories.manage_url} target="_blank" rel="noreferrer">Manage repository access on GitHub</a></p>
        )}
      </div>
      {/* Outside the collapsible body, so it shows on small screens without opening the picker. */}
      {installUrl && <p className="db-install"><a href={installUrl}>Install for your organization</a></p>}
    </section>
  )
}

function SignedIn({ user }: { user: GitHubUser }) {
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [guide, setGuide] = useState(false)
  const [chosen, setChosen] = useState(() => repoInAddress() || stored())
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoad({ status: 'loading' })
    getDashboard(controller.signal)
      .then(data => setLoad({ status: 'ready', data }))
      .catch(error => {
        if (!controller.signal.aborted) setLoad({ status: 'failed', code: error instanceof ApiError ? error.status : 0 })
      })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    const onPop = () => setChosen(repoInAddress())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const data = load.status === 'ready' ? load.data : null
  // With nothing chosen yet, start on the most recently pushed repository.
  const selected = chosen || data?.repositories.items[0]?.name || ''

  const pick = useCallback((name: string) => {
    setChosen(name)
    try { localStorage.setItem(STORED, name) } catch { /* private browsing */ }
    if (name !== repoInAddress()) window.history.pushState(null, '', `?${new URLSearchParams({ repo: name })}`)
  }, [])

  if (load.status === 'failed' && load.code === 401) {
    return (
      <div className="db-card db-notice" role="alert">
        <p>Your GitHub access ended. Sign in again to see your repositories.</p>
        <a className="cx-btn cx-btn-primary cx-btn-sm" href={signInUrl}>Sign in again</a>
      </div>
    )
  }

  return (
    <div className="db-layout">
      <aside className="db-side">
        {load.status === 'loading'
          ? <div className="db-card"><Skeleton rows={6} /></div>
          : <Repositories repositories={data?.repositories ?? null} selected={selected} pick={pick} />}
        {data && data.jira !== undefined && (
          <section className="db-card" aria-labelledby="db-jira-title">
            <div className="db-card-head"><h2 id="db-jira-title">Jira</h2></div>
            <Jira jira={data.jira} />
          </section>
        )}
        <section className="db-card" aria-labelledby="db-clients-title">
          <div className="db-card-head"><h2 id="db-clients-title">Connected assistants</h2></div>
          {data ? <Clients clients={data.clients} connect={() => setGuide(true)} />
            : load.status === 'loading' ? <Skeleton rows={2} />
            : <p className="db-empty">Couldn’t load your connected apps.</p>}
        </section>
      </aside>
      <div className="db-content">
        {load.status === 'failed' && (
          <div className="db-card db-notice" role="alert">
            <p>Couldn’t load your repository list. You can still open one by typing owner/repo.</p>
            <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={() => setAttempt(attempt + 1)}>Try again</button>
          </div>
        )}
        {selected ? <RepositoryView key={selected} name={selected} login={user.login} />
          : load.status === 'loading' ? <Skeleton rows={7} />
          : (
            <div className="db-card db-notice">
              <p>
                {data ? 'The Contexa GitHub App isn’t installed on any repository you can open. Public repositories still work: type owner/repo to open one. ' : 'Choose a repository to see its details. '}
                <a href={`${docs}#quickstart`}>Read the setup guide</a>
              </p>
            </div>
          )}
      </div>
      {guide && <SetupGuide login={user.login} close={() => setGuide(false)} />}
    </div>
  )
}

export default function Dashboard() {
  const { session, signOut } = useSession()

  useEffect(() => {
    const previous = document.title
    document.title = 'Dashboard — Contexa'
    return () => { document.title = previous }
  }, [])

  return (
    <div className="home db" id="top">
      <a href="#main" className="cx-skip">Skip to content</a>
      <header className="cx-header" data-scrolled="true">
        <div className="cx-wrap cx-header-inner">
          <a className="cx-brand" href="/" aria-label="Contexa home">
            <img src="/contexa.svg" width="18" height="18" alt="" />
            Contexa
          </a>
          <div className="cx-header-actions">
            <a className="db-docs" href={docs}>Docs</a>
            <Account session={session} signOut={signOut} />
          </div>
        </div>
      </header>
      <main id="main" className="cx-wrap db-main">
        {session.status === 'loading' && <Skeleton rows={5} />}
        {session.status === 'signed-out' && (
          <div className="db-signin">
            <h1>Sign in to see your dashboard</h1>
            <p>Choose a repository to see its pull requests, issues, commits and the context behind them.</p>
            <a className="cx-btn cx-btn-primary" href={signInUrl}>Sign in with GitHub</a>
          </div>
        )}
        {session.status === 'signed-in' && <SignedIn user={session.user} />}
      </main>
    </div>
  )
}

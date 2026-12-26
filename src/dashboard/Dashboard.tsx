import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Lock, Plug, RefreshCw } from 'lucide-react'
import { signInUrl, useSession, type GitHubUser } from '../auth'
import Account from '../home/Account'
import SetupGuide from '../home/SetupGuide'
import { docs, Logo } from '../home/ui'
import { ApiError, getContext, getDashboard, timeAgo, type Activity, type DashboardData } from './api'
import { LookupForm, LookupResult, type LookupState } from './Lookup'
import { StateIcon } from './StateIcon'
import '../home/home.css'
import './dashboard.css'

type Load = { status: 'loading' } | { status: 'failed'; code: number } | { status: 'ready'; data: DashboardData }

const filters = {
  all: { label: 'All', test: () => true },
  pulls: { label: 'Pull requests', test: (a: Activity) => a.kind === 'pull_request' },
  issues: { label: 'Issues', test: (a: Activity) => a.kind === 'issue' },
  mine: { label: 'Opened by you', test: (a: Activity, login: string) => a.author === login },
}
type Filter = keyof typeof filters

const REPOS_SHOWN = 6
const codeOf = (error: unknown) => (error instanceof ApiError ? error.status : 0)

function Skeleton({ rows }: { rows: number }) {
  return <div className="db-skeleton" aria-hidden="true">{Array.from({ length: rows }, (_, i) => <i key={i} />)}</div>
}

function ActivityList({ activity, login, explain }: { activity: DashboardData['activity']; login: string; explain: (item: Activity) => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const items = activity.items.filter(item => filters[filter].test(item, login))
  return (
    <>
      <div className="db-filters" role="group" aria-label="Filter activity">
        {(Object.keys(filters) as Filter[]).map(key => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{filters[key].label}</button>
        ))}
      </div>
      {items.length ? (
        <ul className="db-activity">
          {items.map(item => (
            <li key={`${item.repo}#${item.number}`}>
              <StateIcon kind={item.kind} state={item.state} />
              <div>
                <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                <p>{item.repo} #{item.number}{item.author && <> by @{item.author}</>}, updated {timeAgo(item.updated_at)}</p>
              </div>
              <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={() => explain(item)}
                aria-label={`View context for ${item.repo} #${item.number}`}>
                View context
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="db-empty">
          {activity.items.length ? 'Nothing recent matches this filter.' : 'No pull requests or issues yet. They’ll show up here once your team opens some.'}
        </p>
      )}
      {!!activity.unavailable.length && (
        <p className="db-foot">Couldn’t read activity in {activity.unavailable.join(', ')}.</p>
      )}
    </>
  )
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
                  : /cursor/i.test(client.name) ? <Logo name="cursor" size={16} />
                  : <Plug size={15} aria-hidden="true" />}
              </span>
              <div><b>{client.name}</b><p>Connected {timeAgo(client.connected_at * 1000)}</p></div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="db-empty">None yet. Connect Claude, ChatGPT or Codex, and it can explain your code using this same history.</p>
      )}
      <button type="button" className={`cx-btn cx-btn-sm db-wide ${clients.length ? 'cx-btn-ghost' : 'cx-btn-primary'}`} onClick={connect}>
        {clients.length ? 'Connect another assistant' : 'Connect an assistant'}
      </button>
    </>
  )
}

function Repositories({ repositories, pick }: { repositories: DashboardData['repositories']; pick: (name: string) => void }) {
  const [all, setAll] = useState(false)
  const { items, total, manage_url } = repositories
  return (
    <>
      <ul className="db-rows">
        {(all ? items : items.slice(0, REPOS_SHOWN)).map(repo => (
          <li key={repo.name}>
            <div>
              <button type="button" className="db-repo" onClick={() => pick(repo.name)} aria-label={`Look up context in ${repo.name}`}>
                {repo.name}
                {repo.private && <><Lock size={12} aria-hidden="true" /><span className="sr-only">(private)</span></>}
              </button>
              <p>
                {[repo.language, `${repo.open} open`, repo.pushed_at && `pushed ${timeAgo(repo.pushed_at)}`].filter(Boolean).join(', ')}
              </p>
            </div>
            <a className="db-icon-btn" href={repo.url} target="_blank" rel="noreferrer" aria-label={`Open ${repo.name} on GitHub`}><ArrowUpRight size={15} /></a>
          </li>
        ))}
      </ul>
      {items.length > REPOS_SHOWN && (
        <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm db-wide" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${items.length}`}
        </button>
      )}
      {total > items.length && <p className="db-foot">Listing {items.length} of {total}. You can look up the others by name.</p>}
      {manage_url && (
        <p className="db-foot"><a href={manage_url} target="_blank" rel="noreferrer">Manage repository access on GitHub</a></p>
      )}
    </>
  )
}

function SignedIn({ user }: { user: GitHubUser }) {
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [guide, setGuide] = useState(false)
  const [repo, setRepo] = useState('')
  const [query, setQuery] = useState('')
  const [lookup, setLookup] = useState<LookupState>({ status: 'idle' })
  const loading = useRef<AbortController>(null)
  const looking = useRef<AbortController>(null)
  const queryRow = useRef<HTMLDivElement>(null)

  const refresh = useCallback(async () => {
    loading.current?.abort()
    const controller = loading.current = new AbortController()
    setLoad({ status: 'loading' })
    try {
      const data = await getDashboard(controller.signal)
      setLoad({ status: 'ready', data })
      // Start on the most recently pushed repository, unless one was typed meanwhile.
      setRepo(current => current || data.repositories.items[0]?.name || '')
    } catch (error) {
      if (!controller.signal.aborted) setLoad({ status: 'failed', code: codeOf(error) })
    }
  }, [])

  useEffect(() => {
    void refresh()
    return () => { loading.current?.abort(); looking.current?.abort() }
  }, [refresh])

  async function find(nextQuery: string, nextRepo: string) {
    const request = { query: nextQuery.trim(), repo: nextRepo.trim() }
    if (!request.query || !request.repo) return
    looking.current?.abort()
    const controller = looking.current = new AbortController()
    setLookup({ status: 'loading', ...request })
    try {
      const context = await getContext(request.query, request.repo, controller.signal)
      setLookup({ status: 'done', ...request, context })
    } catch (error) {
      if (!controller.signal.aborted) setLookup({ status: 'failed', ...request, code: codeOf(error) })
    }
  }

  function explain(item: Activity) {
    const next = `${item.kind === 'issue' ? 'issue' : 'PR'} ${item.number}`
    setRepo(item.repo)
    setQuery(next)
    void find(next, item.repo)
  }

  const focusQuery = () => queryRow.current?.querySelector<HTMLInputElement>('.db-field:not(.db-field-repo) input')?.focus()

  function pick(name: string) {
    setRepo(name)
    setQuery('')
    focusQuery()
  }

  function closeResult() {
    looking.current?.abort()
    setLookup({ status: 'idle' })
    focusQuery()
  }

  const data = load.status === 'ready' ? load.data : null
  const noRepositories = data && !data.repositories.items.length

  return (
    <>
      <div className="db-intro">
        <h1>What do you want to understand?</h1>
        <p>Look up a change and read the pull requests, commits and discussion behind it.</p>
      </div>
      <div ref={queryRow}>
        <LookupForm
          repo={repo} query={query} setRepo={setRepo} setQuery={setQuery}
          repositories={data?.repositories.items.map(r => r.name) ?? []}
          busy={lookup.status === 'loading'} submit={() => void find(query, repo)}
        />
      </div>
      {lookup.status !== 'idle' && (
        <LookupResult state={lookup} retry={() => void find(lookup.query, lookup.repo)} close={closeResult} />
      )}

      {load.status === 'failed' ? (
        <div className="db-card db-notice" role="alert">
          <p>
            {load.code === 401
              ? 'Your GitHub access ended. Sign in again to see your repositories and activity.'
              : 'Couldn’t load your repositories and activity. You can still look up a change above.'}
          </p>
          {load.code === 401
            ? <a className="cx-btn cx-btn-primary cx-btn-sm" href={signInUrl}>Sign in again</a>
            : <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={() => void refresh()}>Try again</button>}
        </div>
      ) : (
        <div className="db-grid" aria-busy={!data}>
          <section className="db-card" aria-labelledby="db-activity-title">
            <div className="db-card-head">
              <h2 id="db-activity-title">Recent activity</h2>
              <button type="button" className="db-icon-btn" aria-label="Refresh" onClick={() => void refresh()} disabled={!data}>
                <RefreshCw size={15} className={data ? undefined : 'db-spin'} />
              </button>
            </div>
            {!data ? <Skeleton rows={7} />
              : noRepositories ? <p className="db-empty">Activity appears here once Contexa can read one of your repositories.</p>
              : <ActivityList activity={data.activity} login={user.login} explain={explain} />}
          </section>
          <div className="db-side">
            <section className="db-card" aria-labelledby="db-clients-title">
              <div className="db-card-head"><h2 id="db-clients-title">Connected assistants</h2></div>
              {data ? <Clients clients={data.clients} connect={() => setGuide(true)} /> : <Skeleton rows={2} />}
            </section>
            <section className="db-card" aria-labelledby="db-repos-title">
              <div className="db-card-head">
                <h2 id="db-repos-title">Repositories</h2>
                {!!data?.repositories.total && <span>{data.repositories.total}</span>}
              </div>
              {!data ? <Skeleton rows={4} />
                : noRepositories ? (
                  <p className="db-empty">
                    The Contexa GitHub App isn’t installed on any repository you can open. Public repositories still work: type one above. <a href={`${docs}#quickstart`}>Read the setup guide</a>
                  </p>
                ) : <Repositories repositories={data.repositories} pick={pick} />}
            </section>
          </div>
        </div>
      )}
      {guide && <SetupGuide login={user.login} close={() => setGuide(false)} />}
    </>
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
            <p>Contexa shows recent pull requests and issues from the repositories your GitHub account can read.</p>
            <a className="cx-btn cx-btn-primary" href={signInUrl}>Sign in with GitHub</a>
          </div>
        )}
        {session.status === 'signed-in' && <SignedIn user={session.user} />}
      </main>
    </div>
  )
}

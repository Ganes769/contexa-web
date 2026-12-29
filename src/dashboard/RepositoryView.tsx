import { useCallback, useEffect, useRef, useState } from 'react'
import { ExternalLink, RefreshCw, Sparkles } from 'lucide-react'
import { signInUrl } from '../auth'
import { ApiError, getContext, getRepository, timeAgo, type Activity, type RepositoryDetails } from './api'
import { Logo } from '../home/ui'
import { LookupForm, LookupResult, type LookupState } from './Lookup'
import { GitHubSearchPanel, JiraSearchPanel } from './Search'
import { StateIcon } from './StateIcon'

const filters = {
  all: { label: 'All', test: () => true },
  open: { label: 'Open', test: (a: Activity) => a.state === 'open' },
  pulls: { label: 'Pull requests', test: (a: Activity) => a.kind === 'pull_request' },
  issues: { label: 'Issues', test: (a: Activity) => a.kind === 'issue' },
  mine: { label: 'Opened by you', test: (a: Activity, login: string) => a.author === login },
}
type Filter = keyof typeof filters

type Load = { status: 'loading' } | { status: 'failed'; code: number } | { status: 'ready'; data: RepositoryDetails }

const modes = [
  ['explain', 'Explain', <Sparkles size={15} aria-hidden="true" />],
  ['github', 'GitHub', <Logo name="github" />],
  ['jira', 'Jira', <Logo name="jira" />],
] as const

const colors = ['#8b9cff', '#7ee2b0', '#f2c879', '#f29bc1', '#7fd1f2', '#85858f']
const codeOf = (error: unknown) => (error instanceof ApiError ? error.status : 0)
const day = new Intl.DateTimeFormat('en', { dateStyle: 'medium' })

const errors: Record<number, string> = {
  403: 'GitHub refused access to this repository, or its rate limit was reached.',
  404: 'Repository not found. Check the name and that your GitHub account can open it.',
}

export function Skeleton({ rows }: { rows: number }) {
  return <div className="db-skeleton" aria-hidden="true">{Array.from({ length: rows }, (_, i) => <i key={i} />)}</div>
}

/** Says why a list has nothing to show: it couldn't be read, or there is nothing in it. */
function Empty({ list, none }: { list: unknown[] | null; none: string }) {
  return <p className="db-empty">{list ? none : 'Couldn’t read this from GitHub. Refresh to try again.'}</p>
}

function ActivityList({ items, login, explain }: { items: Activity[] | null; login: string; explain: (item: Activity) => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const shown = items?.filter(item => filters[filter].test(item, login)) ?? []
  return (
    <>
      <div className="db-filters" role="group" aria-label="Filter activity">
        {(Object.keys(filters) as Filter[]).map(key => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{filters[key].label}</button>
        ))}
      </div>
      {shown.length ? (
        <ul className="db-activity">
          {shown.map(item => (
            <li key={item.number}>
              <StateIcon kind={item.kind} state={item.state} />
              <div>
                <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
                <p>#{item.number}{item.author && <> by @{item.author}</>}, updated {timeAgo(item.updated_at)}</p>
              </div>
              <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={() => explain(item)}
                aria-label={`View context for ${item.kind === 'issue' ? 'issue' : 'pull request'} ${item.number}`}>
                View context
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty list={items} none={items?.length ? 'Nothing recent matches this filter.' : 'No pull requests or issues yet.'} />
      )}
    </>
  )
}

function CommitList({ items }: { items: RepositoryDetails['commits'] }) {
  if (!items?.length) return <Empty list={items} none="No commits yet." />
  return (
    <ul className="db-history">
      {items.map(commit => (
        <li key={commit.sha}>
          <code>{commit.sha}</code>
          <div>
            <a href={commit.url} target="_blank" rel="noreferrer">{commit.message}</a>
            <p>{[commit.author, commit.date && timeAgo(commit.date)].filter(Boolean).join(', ')}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Card({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="db-card" aria-labelledby={id}>
      <div className="db-card-head"><h2 id={id}>{title}</h2></div>
      {children}
    </section>
  )
}

function Languages({ items }: { items: NonNullable<RepositoryDetails['languages']> }) {
  const total = items.reduce((sum, item) => sum + item.bytes, 0)
  const top = items.slice(0, colors.length - 1)
  const rest = total - top.reduce((sum, item) => sum + item.bytes, 0)
  const parts = rest > 0 ? [...top, { name: 'Other', bytes: rest }] : top
  return (
    <>
      <div className="db-bar" aria-hidden="true">
        {parts.map((part, i) => <span key={part.name} style={{ flexGrow: part.bytes, background: colors[i] }} />)}
      </div>
      <ul className="db-people">
        {parts.map((part, i) => (
          <li key={part.name}>
            <span><i style={{ background: colors[i] }} />{part.name}</span>
            <span>{((part.bytes / total) * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Aside({ repo }: { repo: RepositoryDetails }) {
  const about: [string, React.ReactNode][] = [
    ['Default branch', repo.default_branch],
    ['License', repo.license ?? 'None'],
    ['Created', day.format(new Date(repo.created_at))],
    ['Last push', repo.pushed_at ? timeAgo(repo.pushed_at) : 'Never'],
  ]
  if (repo.homepage && /^https?:\/\//i.test(repo.homepage)) {
    about.push(['Website', <a href={repo.homepage} target="_blank" rel="noreferrer">{repo.homepage.replace(/^https?:\/\/|\/$/gi, '')}</a>])
  }
  return (
    <div className="db-aside">
      <Card id="db-about" title="About">
        <dl className="db-about">
          {about.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
        </dl>
      </Card>
      <Card id="db-languages" title="Languages">
        {repo.languages?.length ? <Languages items={repo.languages} /> : <Empty list={repo.languages} none="No code detected yet." />}
      </Card>
      <Card id="db-contributors" title="Top contributors">
        {repo.contributors?.length ? (
          <ul className="db-people">
            {repo.contributors.map(person => (
              <li key={person.login}>
                {person.url ? <a href={person.url} target="_blank" rel="noreferrer">@{person.login}</a> : <span>{person.login}</span>}
                <span>{person.commits} {person.commits === 1 ? 'commit' : 'commits'}</span>
              </li>
            ))}
          </ul>
        ) : <Empty list={repo.contributors} none="No contributors yet." />}
      </Card>
      <Card id="db-releases" title="Releases">
        {repo.releases?.length ? (
          <ul className="db-people">
            {repo.releases.map(release => (
              <li key={release.url}>
                <a href={release.url} target="_blank" rel="noreferrer">{release.name}</a>
                {release.published_at && <span>{timeAgo(release.published_at)}</span>}
              </li>
            ))}
          </ul>
        ) : <Empty list={repo.releases} none="No releases yet." />}
      </Card>
    </div>
  )
}

/** Everything about one repository. Remounted on each switch, so nothing carries over. */
export default function RepositoryView({ name, login }: { name: string; login: string }) {
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [tab, setTab] = useState<'activity' | 'commits'>('activity')
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState<(typeof modes)[number][0]>('explain')
  const [lookup, setLookup] = useState<LookupState>({ status: 'idle' })
  const loading = useRef<AbortController>(null)
  const looking = useRef<AbortController>(null)
  const queryRow = useRef<HTMLDivElement>(null)

  const refresh = useCallback(async () => {
    loading.current?.abort()
    const controller = loading.current = new AbortController()
    setLoad({ status: 'loading' })
    try {
      setLoad({ status: 'ready', data: await getRepository(name, controller.signal) })
    } catch (error) {
      if (!controller.signal.aborted) setLoad({ status: 'failed', code: codeOf(error) })
    }
  }, [name])

  useEffect(() => {
    void refresh()
    return () => { loading.current?.abort(); looking.current?.abort() }
  }, [refresh])

  async function find(next: string) {
    const request = { query: next.trim(), repo: name }
    if (!request.query) return
    looking.current?.abort()
    const controller = looking.current = new AbortController()
    setLookup({ status: 'loading', ...request })
    try {
      const context = await getContext(request.query, name, controller.signal)
      setLookup({ status: 'done', ...request, context })
    } catch (error) {
      if (!controller.signal.aborted) setLookup({ status: 'failed', ...request, code: codeOf(error) })
    }
  }

  function explain(item: Activity) {
    open(`${item.kind === 'issue' ? 'issue' : 'PR'} ${item.number}`)
  }

  function open(next: string) {
    setQuery(next)
    void find(next)
  }

  function closeResult() {
    looking.current?.abort()
    setLookup({ status: 'idle' })
    queryRow.current?.querySelector<HTMLInputElement>(':scope > :not([hidden]) input')?.focus()
  }

  const repo = load.status === 'ready' ? load.data : null
  const result = lookup.status !== 'idle' && <LookupResult state={lookup} retry={() => void find(lookup.query)} close={closeResult} />
  const count = (value: number | null) => (value === null ? '—' : value.toLocaleString('en'))

  return (
    <>
      <div className="db-repo-head">
        <div>
          <h1>
            {repo?.name ?? name}
            {repo && <span className="db-badge">{repo.private ? 'Private' : 'Public'}</span>}
            {repo?.archived && <span className="db-badge">Archived</span>}
          </h1>
          {repo && <p>{repo.description || 'No description.'}</p>}
        </div>
        <div className="db-repo-actions">
          <button type="button" className="db-icon-btn" aria-label="Refresh" onClick={() => void refresh()} disabled={load.status === 'loading'}>
            <RefreshCw size={15} className={load.status === 'loading' ? 'db-spin' : undefined} />
          </button>
          <a className="cx-btn cx-btn-ghost cx-btn-sm" href={repo?.url ?? `https://github.com/${name}`} target="_blank" rel="noreferrer">
            GitHub <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>

      {repo && (
        <dl className="db-stats">
          <div><dt>Open pull requests</dt><dd>{repo.open.pulls === 100 ? '100+' : count(repo.open.pulls)}</dd></div>
          <div><dt>Open issues</dt><dd>{count(repo.open.issues)}</dd></div>
          <div><dt>Stars</dt><dd>{count(repo.stars)}</dd></div>
          <div><dt>Forks</dt><dd>{count(repo.forks)}</dd></div>
        </dl>
      )}

      <div className="db-modes" role="group" aria-label="Explain or search">
        {modes.map(([key, label, icon]) => (
          <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}>{icon}<span>{key !== 'explain' && <span className="db-wide-only">Search </span>}{label}</span></button>
        ))}
      </div>
      <div ref={queryRow}>
        <div hidden={mode !== 'explain'}>
          <LookupForm query={query} setQuery={setQuery} busy={lookup.status === 'loading'} submit={() => void find(query)} />
          {mode === 'explain' && result}
        </div>
        {/* Both stay mounted, so switching tabs keeps what was found. */}
        <div hidden={mode !== 'github'}><GitHubSearchPanel repo={name} explain={open} detail={mode === 'github' && result} /></div>
        <div hidden={mode !== 'jira'}><JiraSearchPanel explain={open} detail={mode === 'jira' && result} /></div>
      </div>

      {load.status === 'failed' ? (
        <div className="db-card db-notice db-below" role="alert">
          <p>
            {load.code === 401
              ? 'Your GitHub access ended. Sign in again to see this repository.'
              : errors[load.code] ?? 'Couldn’t load this repository’s details. You can still look up a change above.'}
          </p>
          {load.code === 401
            ? <a className="cx-btn cx-btn-primary cx-btn-sm" href={signInUrl}>Sign in again</a>
            : <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={() => void refresh()}>Try again</button>}
        </div>
      ) : !repo ? (
        <div className="db-card db-below" aria-busy="true"><Skeleton rows={7} /></div>
      ) : (
        <div className="db-grid">
          <section className="db-card" aria-label="Repository history">
            <div className="db-card-head">
              <div className="db-tabs" role="group" aria-label="Show">
                <button type="button" aria-pressed={tab === 'activity'} onClick={() => setTab('activity')}>Activity</button>
                <button type="button" aria-pressed={tab === 'commits'} onClick={() => setTab('commits')}>Commits</button>
              </div>
            </div>
            {tab === 'activity'
              ? <ActivityList items={repo.activity} login={login} explain={explain} />
              : <CommitList items={repo.commits} />}
          </section>
          <Aside repo={repo} />
        </div>
      )}
    </>
  )
}

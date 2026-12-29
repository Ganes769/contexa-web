import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { FileCode, LoaderCircle, Search } from 'lucide-react'
import { Logo } from '../home/ui'
import { ApiError, searchGitHub, searchJira, timeAgo } from './api'
import { StateIcon } from './StateIcon'

type Row = {
  id: string
  url: string
  title: string
  note: string
  icon: ReactNode
  /** What to ask the explain box about this result. */
  query: string
}
type Page = { rows: Row[]; next?: string }
type Fetch = (pageToken: string, signal: AbortSignal) => Promise<Page>
type State = { status: 'idle' | 'loading' | 'done' | 'failed'; rows: Row[]; next?: string; error?: ApiError }

function useSearch() {
  const [state, setState] = useState<State>({ status: 'idle', rows: [] })
  const request = useRef<AbortController>(null)
  const last = useRef<{ fetch: Fetch; token: string }>(null)
  useEffect(() => () => request.current?.abort(), [])

  async function run(fetch: Fetch, token = '') {
    request.current?.abort()
    const controller = request.current = new AbortController()
    last.current = { fetch, token }
    // A further page adds to what is shown; a new search replaces it.
    setState(before => ({ status: 'loading', rows: token ? before.rows : [] }))
    try {
      const page = await fetch(token, controller.signal)
      setState(before => ({ status: 'done', rows: token ? [...before.rows, ...page.rows] : page.rows, next: page.next }))
    } catch (error) {
      if (controller.signal.aborted) return
      setState(before => ({ status: 'failed', rows: before.rows, error: error instanceof ApiError ? error : new ApiError(0) }))
    }
  }

  return {
    state,
    start: (fetch: Fetch) => void run(fetch),
    more: () => { if (last.current && state.next) void run(last.current.fetch, state.next) },
    retry: () => { if (last.current) void run(last.current.fetch, last.current.token) },
  }
}

type FormProps = {
  label: string
  placeholder: string
  required?: boolean
  value: string
  setValue: (value: string) => void
  busy: boolean
  submit: () => void
  children?: ReactNode
}

function SearchForm({ label, placeholder, required, value, setValue, busy, submit, children }: FormProps) {
  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit()
  }
  return (
    <form className={children ? 'db-lookup db-has-kind' : 'db-lookup'} onSubmit={onSubmit} role="search">
      <label className="db-field">
        <span>{label}</span>
        <input
          type="search" value={value} onChange={e => setValue(e.target.value)} required={required}
          placeholder={placeholder} autoComplete="off" autoCapitalize="none" spellCheck={false}
        />
      </label>
      {children}
      <button type="submit" className="cx-btn cx-btn-primary" disabled={busy}>
        {busy ? <LoaderCircle size={15} className="db-spin" aria-hidden="true" /> : <Search size={15} aria-hidden="true" />}
        Search
      </button>
    </form>
  )
}

function Results({ search, explain, failure }: {
  search: ReturnType<typeof useSearch>
  explain: (query: string) => void
  failure: (error: ApiError) => ReactNode
}) {
  const { status, rows, next, error } = search.state
  if (status === 'idle') return null
  return (
    <section className="db-card db-results" aria-label="Search results" aria-busy={status === 'loading'}>
      {!!rows.length && (
        <ul>
          {rows.map(row => (
            <li key={row.id}>
              {row.icon}
              <div>
                <a href={row.url} target="_blank" rel="noreferrer">{row.title}</a>
                {row.note && <p>{row.note}</p>}
              </div>
              <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={() => explain(row.query)} aria-label={`View context for ${row.query}`}>
                View context
              </button>
            </li>
          ))}
        </ul>
      )}
      {status === 'loading' && <div className="db-skeleton" aria-hidden="true"><i /><i /><i /></div>}
      {status === 'done' && !rows.length && <p className="db-empty" role="status">Nothing matched. Try other words.</p>}
      {status === 'failed' && error && (
        <div className="db-notice" role="alert">
          {failure(error)}
          <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={search.retry}>Try again</button>
        </div>
      )}
      {status === 'done' && next && <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm db-wide" onClick={search.more}>Load more</button>}
    </section>
  )
}

type PanelProps = {
  explain: (query: string) => void
  /** The context opened from a result, shown between the form and the list. */
  detail: ReactNode
}

export function GitHubSearchPanel({ repo, explain, detail }: PanelProps & { repo: string }) {
  const [value, setValue] = useState('')
  const [kind, setKind] = useState('')
  const search = useSearch()

  function submit() {
    const query = value.trim()
    search.start(async (page_token, signal) => {
      const found = await searchGitHub({ repo, query, kind, page_token }, signal)
      return {
        next: found.next_page_token,
        rows: [
          ...(found.issues ?? []).map(item => {
            const pull = item.url.includes('/pull/')
            return {
              id: item.url,
              url: item.url,
              title: item.title,
              note: [`#${item.number}`, item.state, item.author && `by @${item.author}`, `updated ${timeAgo(item.updated)}`].filter(Boolean).join(', '),
              icon: <StateIcon kind={pull ? 'pull_request' : 'issue'} state={item.state as 'open' | 'closed' | 'merged'} />,
              query: `${pull ? 'PR' : 'issue'} ${item.number}`,
            }
          }),
          ...(found.code ?? []).map(item => ({
            id: item.url, url: item.url, title: item.path, note: '',
            icon: <FileCode size={17} aria-hidden="true" />, query: item.path,
          })),
        ],
      }
    })
  }

  return (
    <div className="db-search-panel">
      <SearchForm
        label={`Search ${repo}`} placeholder={kind === 'code' ? 'Words in the code' : 'Words, is:open, author:name'}
        required={kind === 'code'} value={value} setValue={setValue} busy={search.state.status === 'loading'} submit={submit}
      >
        <select className="db-kind" aria-label="What to search" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="">Pull requests and issues</option>
          <option value="pr">Pull requests</option>
          <option value="issue">Issues</option>
          <option value="code">Code</option>
        </select>
      </SearchForm>
      {detail}
      <Results
        search={search} explain={explain}
        failure={error => <p>{error.status === 401 ? 'Your GitHub access ended. Sign in again to search.' : error.detail ?? 'Contexa couldn’t search GitHub.'}</p>}
      />
    </div>
  )
}

export function JiraSearchPanel({ explain, detail }: PanelProps) {
  const [value, setValue] = useState('')
  const search = useSearch()

  function submit() {
    const query = value.trim()
    search.start(async (page_token, signal) => {
      const found = await searchJira({ query, page_token }, signal)
      return {
        next: found.next_page_token,
        rows: found.issues.map(issue => ({
          id: issue.key,
          url: issue.url,
          title: issue.summary ?? issue.key,
          note: [issue.key, issue.issuetype, issue.status, issue.assignee, issue.updated && `updated ${timeAgo(issue.updated)}`].filter(Boolean).join(', '),
          icon: <Logo name="jira" size={18} />,
          query: issue.key,
        })),
      }
    })
  }

  return (
    <div className="db-search-panel">
      <SearchForm
        label="Search Jira" placeholder="Words or ABC-123, empty for recent"
        value={value} setValue={setValue} busy={search.state.status === 'loading'} submit={submit}
      />
      {detail}
      <Results
        search={search} explain={explain}
        failure={error => error.status === 409
          ? <p>Jira isn’t connected. <a href="/auth/jira">Connect Jira</a></p>
          : <p>{error.status === 401 ? 'Your GitHub access ended. Sign in again to search.' : error.detail ?? 'Contexa couldn’t reach Jira.'}</p>}
      />
    </div>
  )
}

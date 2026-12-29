import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { ExternalLink, LoaderCircle, Search, X } from 'lucide-react'
import { CopyButton } from '../home/ui'
import { timeAgo, type Context, type JiraIssueContext, type Thread } from './api'
import { StateIcon } from './StateIcon'

export type LookupState =
  | { status: 'idle' }
  | { status: 'loading'; query: string; repo: string }
  | { status: 'failed'; query: string; repo: string; code: number }
  | { status: 'done'; query: string; repo: string; context: Context }

type FormProps = {
  query: string
  busy: boolean
  setQuery: (value: string) => void
  submit: () => void
}

export function LookupForm({ query, busy, setQuery, submit }: FormProps) {
  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit()
  }
  return (
    <form className="db-lookup" onSubmit={onSubmit}>
      <label className="db-field">
        <span>Pull request, issue, Jira key, file or topic</span>
        <input
          value={query} onChange={e => setQuery(e.target.value)} required
          placeholder="PR 12, issue 8, src/index.ts or auth"
          autoComplete="off" autoCapitalize="none" spellCheck={false}
        />
      </label>
      <button type="submit" className="cx-btn cx-btn-primary" disabled={busy}>
        {busy ? <LoaderCircle size={15} className="db-spin" aria-hidden="true" /> : <Search size={15} aria-hidden="true" />}
        Find context
      </button>
    </form>
  )
}

const errors: Record<number, string> = {
  400: 'That repository name isn’t valid. Use the form owner/repo.',
  401: 'Your GitHub access ended. Sign in again to look this up.',
  403: 'GitHub refused access to this repository, or its rate limit was reached.',
  404: 'Nothing found. Check the name and number, and that your GitHub account can open the repository.',
}

function Section({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section className="db-evidence">
      <h3>{title}{count !== undefined && <span>{count}</span>}</h3>
      {children}
    </section>
  )
}

function Commits({ items }: { items: { sha: string; message: string; note?: string }[] }) {
  return (
    <ul className="db-commits">
      {items.map(({ sha, message, note }) => (
        <li key={sha}>
          <code>{sha}</code>
          <span>{message.split('\n')[0]}{note && <small>{note}</small>}</span>
        </li>
      ))}
    </ul>
  )
}

function Links({ items }: { items: { number: number; title: string; url: string }[] }) {
  return (
    <ul className="db-links">
      {items.map(pr => (
        <li key={pr.url}><a href={pr.url} target="_blank" rel="noreferrer"><b>#{pr.number}</b> {pr.title}</a></li>
      ))}
    </ul>
  )
}

function ThreadBody({ thread }: { thread: Thread }) {
  const comments = [...(thread.discussion ?? []), ...(thread.review_comments ?? [])]
  return (
    <>
      <Section title="Description">
        {thread.description
          ? <p className="db-prose">{thread.description}</p>
          : <p className="db-quiet">The author left no description.</p>}
      </Section>
      {!!comments.length && (
        <Section title="Discussion" count={comments.length}>
          <ul className="db-comments">
            {comments.map((c, i) => (
              <li key={c.url ?? i}>
                <p><b>{c.by ? `@${c.by}` : 'Deleted account'}</b>{c.path && <> on <code>{c.path}{c.line ? `:${c.line}` : ''}</code></>}</p>
                <p className="db-prose">{c.text}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {!!thread.commits?.length && <Section title="Commits" count={thread.commits.length}><Commits items={thread.commits} /></Section>}
      {!!thread.files?.length && (
        <Section title="Files changed" count={thread.files.length}>
          <ul className="db-files">{thread.files.map(f => <li key={f.path}><code>{f.path}</code><span>{f.status}</span></li>)}</ul>
        </Section>
      )}
    </>
  )
}

const text = (value: unknown) => (typeof value === 'string' ? value : '')

function JiraBody({ context }: { context: JiraIssueContext }) {
  const { jira, github } = context
  const comments = jira.comments?.items ?? []
  const lists = [['Pull requests', github.pull_requests], ['GitHub issues', github.issues]] as const
  return (
    <>
      {jira.connected === false ? (
        <p className="db-quiet db-evidence">Jira isn’t connected. <a href="/auth/jira">Connect Jira</a> to read this ticket.</p>
      ) : jira.error ? (
        <p className="db-quiet db-evidence">{jira.error}</p>
      ) : (
        <Section title="Description">
          {text(jira.fields?.Description)
            ? <p className="db-prose">{text(jira.fields?.Description)}</p>
            : <p className="db-quiet">This ticket has no description.</p>}
        </Section>
      )}
      {!!comments.length && (
        <Section title="Comments" count={comments.length}>
          <ul className="db-comments">
            {comments.map((c, i) => (
              <li key={i}><p><b>{c.by ?? 'Deleted account'}</b></p><p className="db-prose">{c.text}</p></li>
            ))}
          </ul>
        </Section>
      )}
      {lists.map(([title, found]) => !Array.isArray(found)
        ? <Section key={title} title={title}><p className="db-quiet">{found.error}</p></Section>
        : !!found.length && <Section key={title} title={title} count={found.length}><Links items={found} /></Section>)}
      {Array.isArray(github.commits) && !!github.commits.length && (
        <Section title="Commits" count={github.commits.length}>
          <Commits items={github.commits.map(c => ({ ...c, note: c.repo }))} />
        </Section>
      )}
    </>
  )
}

function Body({ context }: { context: Context }) {
  if (context.kind === 'file') {
    return (
      <>
        {!!context.pull_requests.length && (
          <Section title="Pull requests behind this file" count={context.pull_requests.length}><Links items={context.pull_requests} /></Section>
        )}
        <Section title="Recent commits" count={context.history.length}>
          <Commits items={context.history.map(c => ({ ...c, note: [c.author, c.date && timeAgo(c.date)].filter(Boolean).join(', ') }))} />
        </Section>
      </>
    )
  }
  if (context.kind === 'topic') {
    return context.pull_requests.length
      ? <Section title="Matching pull requests" count={context.pull_requests.length}><Links items={context.pull_requests} /></Section>
      : <p className="db-quiet db-evidence">No pull request in this repository mentions “{context.query}”. Try another word, or a file path.</p>
  }
  if (context.kind === 'jira_issue') return <JiraBody context={context} />
  return <ThreadBody thread={context} />
}

export function LookupResult({ state, retry, close }: { state: Exclude<LookupState, { status: 'idle' }>; retry: () => void; close: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  // The result can open far from the row that asked for it, so bring the reader to it.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.closest('section')?.scrollIntoView({ block: 'nearest' })
  }, [state.status, state.query, state.repo])

  const context = state.status === 'done' ? state.context : null
  const thread = context && 'title' in context ? context : null
  const title = state.status === 'loading' ? `Reading ${state.query}…`
    : state.status === 'failed' ? `Couldn’t read ${state.query}`
    : thread ? thread.title
    : context?.kind === 'jira_issue' ? [context.key, text(context.jira.fields?.Summary)].filter(Boolean).join(': ')
    : context?.kind === 'file' ? context.path : `Topic: ${state.query}`
  const prompt = `Use explain_context to explain ${state.query} in ${state.repo}`

  return (
    <section className="db-card db-result" aria-labelledby="db-result-title" aria-busy={state.status === 'loading'}>
      <div className="db-result-head">
        {thread && <StateIcon kind={thread.kind} state={thread.state} />}
        <div>
          <h2 id="db-result-title" ref={heading} tabIndex={-1}>{title}</h2>
          <p>
            {state.repo}
            {context?.kind === 'jira_issue' && text(context.jira.fields?.Status) && <>, {text(context.jira.fields?.Status)}</>}
            {thread && <> #{thread.number}, {thread.state}{thread.author && <>, by @{thread.author}</>}</>}
          </p>
        </div>
        {context?.kind === 'jira_issue' && context.jira.url && (
          <a className="cx-btn cx-btn-ghost cx-btn-sm" href={context.jira.url} target="_blank" rel="noreferrer" aria-label="Open in Jira">
            <span className="db-wide-only">Jira</span> <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
        {thread && (
          <a className="cx-btn cx-btn-ghost cx-btn-sm" href={thread.url} target="_blank" rel="noreferrer" aria-label="Open on GitHub">
            <span className="db-wide-only">GitHub</span> <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
        <button type="button" className="db-icon-btn" aria-label="Close result" onClick={close}><X size={17} /></button>
      </div>
      {state.status === 'loading' && <div className="db-skeleton" aria-hidden="true"><i /><i /><i /></div>}
      {state.status === 'failed' && (
        <div className="db-notice" role="alert">
          <p>{errors[state.code] ?? 'Contexa couldn’t reach GitHub.'}</p>
          <button type="button" className="cx-btn cx-btn-ghost cx-btn-sm" onClick={retry}>Try again</button>
        </div>
      )}
      {context && (
        <>
          <Body context={context} />
          <div className="db-prompt">
            <span>Ask your AI assistant to explain it</span>
            <div><code>{prompt}</code><CopyButton text={prompt} label="Copy the question for your AI assistant" /></div>
          </div>
        </>
      )}
    </section>
  )
}

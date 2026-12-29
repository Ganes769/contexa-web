export type Repository = {
  name: string
  url: string
  private: boolean
  language: string | null
  /** Open issues and pull requests together; GitHub counts them as one. */
  open: number
  pushed_at: string | null
  /** Where the App installation is. Both are absent on an older Worker. */
  source?: 'personal' | 'org'
  org?: { id: number; name: string } | null
}

export type Activity = {
  kind: 'pull_request' | 'issue'
  repo: string
  number: number
  title: string
  url: string
  author: string | null
  state: 'open' | 'closed' | 'merged'
  updated_at: string
}

export type DashboardData = {
  repositories: { total: number; manage_url: string | null; items: Repository[] }
  activity: { items: Activity[]; unavailable: string[] }
  /** AI apps connected over MCP; null when the list couldn't be read. */
  clients: { name: string; connected_at: number }[] | null
  /** The user's Jira link; null when it couldn't be read, absent on a Worker without Jira support. */
  jira?: { configured: boolean; connected: boolean; site_url: string | null } | null
}

/** One repository in detail. A null section couldn't be read; an empty one has nothing in it. */
export type RepositoryDetails = {
  name: string
  url: string
  private: boolean
  archived: boolean
  description: string | null
  homepage: string | null
  default_branch: string
  license: string | null
  stars: number
  forks: number
  created_at: string
  pushed_at: string | null
  /** null when GitHub's answer doesn't give an exact number. */
  open: { pulls: number | null; issues: number | null }
  activity: Activity[] | null
  commits: { sha: string; url: string; message: string; author: string | null; date: string | null }[] | null
  contributors: { login: string; url: string | null; commits: number }[] | null
  languages: { name: string; bytes: number }[] | null
  releases: { name: string; url: string; published_at: string | null }[] | null
}

type Comment = { by?: string | null; text: string; url?: string | null; path?: string | null; line?: number | null }

export type Thread = {
  kind: 'pull_request' | 'issue'
  number: number
  title: string
  url: string
  author?: string | null
  state: string
  description: string
  discussion: Comment[]
  review_comments?: Comment[]
  commits?: { sha: string; message: string }[]
  files?: { path: string; status: string }[]
}

export type FileContext = {
  kind: 'file'
  path: string
  history: { sha: string; author?: string; date?: string; message: string }[]
  pull_requests: { number: number; title: string; url: string }[]
}

export type TopicContext = {
  kind: 'topic'
  query: string
  pull_requests: { number: number; title: string; url: string; state: string }[]
}

/** A GitHub list, or why it couldn't be searched. */
type Found<T> = T[] | { error: string }

export type JiraIssueContext = {
  kind: 'jira_issue'
  key: string
  jira: {
    connected?: boolean
    connect_url?: string
    error?: string
    url?: string
    /** Every field of the issue, under its display name. */
    fields?: Record<string, unknown>
    comments?: { items: { by?: string; text: string }[] }
  }
  github: {
    pull_requests: Found<{ number: number; title: string; url: string }>
    issues: Found<{ number: number; title: string; url: string }>
    commits: Found<{ sha: string; repo: string; url: string; message: string }>
  }
}

export type Context = Thread | FileContext | TopicContext | JiraIssueContext

export type GitHubSearch = {
  issues?: { number: number; title: string; url: string; state: string; author?: string; updated: string }[]
  code?: { path: string; url: string }[]
  next_page_token?: string
}

export type JiraSearch = {
  issues: { key: string; url: string; summary?: string; status?: string; issuetype?: string; assignee?: string; updated?: string }[]
  next_page_token?: string
}

export class ApiError extends Error {
  /** `detail`: the server's own explanation, when it sent one. */
  constructor(readonly status: number, readonly detail?: string) {
    super(`Request failed (${status})`)
  }
}

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new ApiError(response.status, body?.error)
  }
  // A host that doesn't forward this route answers with the site's HTML.
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw new ApiError(502)
  return response.json() as Promise<T>
}

export const getDashboard = (signal: AbortSignal) => get<DashboardData>('/api/dashboard', signal)

export const getRepository = (repo: string, signal: AbortSignal) =>
  get<RepositoryDetails>(`/api/repository?${new URLSearchParams({ repo })}`, signal)

export const getContext = (query: string, repo: string, signal: AbortSignal) =>
  get<Context>(`/api/context?${new URLSearchParams({ query, repo })}`, signal)

const search = <T>(source: 'github' | 'jira', params: Record<string, string>, signal: AbortSignal) =>
  get<T>(`/api/search/${source}?${new URLSearchParams(Object.entries(params).filter(([, value]) => value))}`, signal)

export const searchGitHub = (params: { repo: string; query: string; kind: string; page_token: string }, signal: AbortSignal) =>
  search<GitHubSearch>('github', params, signal)

export const searchJira = (params: { query: string; page_token: string }, signal: AbortSignal) =>
  search<JiraSearch>('jira', params, signal)

export async function disconnectJira() {
  const response = await fetch('/auth/jira/disconnect', { method: 'POST' })
  if (!response.ok) throw new ApiError(response.status)
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const units = [['year', 31_536_000], ['month', 2_592_000], ['week', 604_800], ['day', 86_400], ['hour', 3600], ['minute', 60]] as const

export function timeAgo(time: number | string) {
  const seconds = (new Date(time).getTime() - Date.now()) / 1000
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return relative.format(Math.trunc(seconds / size), unit)
  }
  return 'just now'
}

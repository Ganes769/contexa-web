export type Repository = {
  name: string
  url: string
  private: boolean
  language: string | null
  /** Open issues and pull requests together; GitHub counts them as one. */
  open: number
  pushed_at: string | null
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

export type Context = Thread | FileContext | TopicContext

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed (${status})`)
  }
}

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new ApiError(response.status)
  // A host that doesn't forward this route answers with the site's HTML.
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw new ApiError(502)
  return response.json() as Promise<T>
}

export const getDashboard = (signal: AbortSignal) => get<DashboardData>('/api/dashboard', signal)

export const getRepository = (repo: string, signal: AbortSignal) =>
  get<RepositoryDetails>(`/api/repository?${new URLSearchParams({ repo })}`, signal)

export const getContext = (query: string, repo: string, signal: AbortSignal) =>
  get<Context>(`/api/context?${new URLSearchParams({ query, repo })}`, signal)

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

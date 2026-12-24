// Illustrative data for the homepage demo. The repository, pull requests and
// commits are fictional; the call shape and answer structure match explain_context.

export type SourceKind = 'pr' | 'issue' | 'commit' | 'file'
export type Source = { id: string; kind: SourceKind; ref: string; title: string; meta: string }
export type Segment = string | { cite: string }
export type Part = { heading: string; body: Segment[] }
export type Scenario = {
  id: string
  question: string
  query: string
  steps: string[]
  answer: Part[]
  sources: string[]
}

export const repo = 'example/issue-tracker'

export const sources: Record<string, Source> = {
  pr5: { id: 'pr5', kind: 'pr', ref: '#5', title: 'Add Turso database integration', meta: 'Merged · 4 commits · 6 files' },
  pr3: { id: 'pr3', kind: 'pr', ref: '#3', title: 'Store issues in memory for the prototype', meta: 'Merged · 2 commits' },
  issue4: { id: 'issue4', kind: 'issue', ref: '#4', title: 'Issues disappear after every redeploy', meta: 'Closed by #5 · 3 comments' },
  c1: { id: 'c1', kind: 'commit', ref: 'a3f9c21', title: 'Add libSQL client and issues schema', meta: 'src/db/database.ts' },
  c2: { id: 'c2', kind: 'commit', ref: '7d1e004', title: 'Move issue queries into a repository layer', meta: 'src/repositories/issues.ts' },
  c3: { id: 'c3', kind: 'commit', ref: '2b8c6fe', title: 'Read database URL and token from env', meta: 'src/db/database.ts' },
  db: { id: 'db', kind: 'file', ref: 'src/db/database.ts', title: 'createClient() and migrate()', meta: 'Lines 1–42' },
  repoFile: { id: 'repoFile', kind: 'file', ref: 'src/repositories/issues.ts', title: 'listIssues(), createIssue()', meta: 'Lines 8–61' },
}

export const scenarios: Scenario[] = [
  {
    id: 'turso',
    question: 'Why did we move the database to Turso?',
    query: 'database migration',
    steps: ['Searching pull requests for “database migration”', 'Reading PR #5 and its review', 'Following the linked issue #4', 'Building context for the answer'],
    answer: [
      { heading: 'Summary', body: ['Issues were held in memory, so every deploy wiped them ', { cite: 'issue4' }, '. PR #5 replaced the store with a Turso database to keep data across deployments ', { cite: 'pr5' }, '.'] },
      { heading: 'Key decisions', body: ['The review chose libSQL over a hosted Postgres because it runs on the same edge runtime as the app ', { cite: 'pr5' }, '. The in-memory store from PR #3 was always meant as a prototype ', { cite: 'pr3' }, '.'] },
      { heading: 'Unknowns', body: ['No benchmark or cost comparison is recorded in the pull request.'] },
    ],
    sources: ['pr5', 'issue4', 'pr3'],
  },
  {
    id: 'pr5',
    question: 'What happened in PR #5?',
    query: 'PR 5',
    steps: ['Fetching the description of PR #5', 'Reading 4 commits', 'Reading 6 changed files with patches', 'Reading review comments'],
    answer: [
      { heading: 'Summary', body: ['PR #5 added a libSQL client and an issues table ', { cite: 'c1' }, ', moved queries into a repository layer ', { cite: 'c2' }, ' and read credentials from the environment ', { cite: 'c3' }, '.'] },
      { heading: 'Impact', body: ['Route handlers no longer touch storage directly; they call functions in issues.ts ', { cite: 'repoFile' }, '. It closed issue #4 ', { cite: 'issue4' }, '.'] },
      { heading: 'Unknowns', body: ['The PR doesn’t say how existing in-memory data was handled.'] },
    ],
    sources: ['pr5', 'c1', 'c2', 'c3', 'repoFile', 'issue4'],
  },
  {
    id: 'impl',
    question: 'How does the database layer work?',
    query: 'src/db/database.ts',
    steps: ['Reading src/db/database.ts', 'Loading the 10 most recent commits', 'Finding the pull requests behind them', 'Building context for the answer'],
    answer: [
      { heading: 'Summary', body: ['database.ts creates one libSQL client from two environment variables ', { cite: 'c3' }, ' and runs the schema migration at startup ', { cite: 'db' }, '.'] },
      { heading: 'Background', body: ['It was introduced in PR #5 ', { cite: 'pr5' }, '. Queries live in the repository layer, not in this file ', { cite: 'c2' }, '.'] },
      { heading: 'Unknowns', body: ['There are no tests covering migrate().'] },
    ],
    sources: ['db', 'c3', 'c2', 'pr5'],
  },
  {
    id: 'change',
    question: 'Why was issues.ts changed?',
    query: 'src/repositories/issues.ts',
    steps: ['Reading src/repositories/issues.ts', 'Loading the 10 most recent commits', 'Finding the pull requests behind them', 'Building context for the answer'],
    answer: [
      { heading: 'Summary', body: ['issues.ts was created to keep SQL out of route handlers ', { cite: 'c2' }, ', as a reviewer requested on PR #5 ', { cite: 'pr5' }, '.'] },
      { heading: 'Key decisions', body: ['Every function takes the client as an argument, so tests can pass an in-memory database ', { cite: 'repoFile' }, '.'] },
      { heading: 'Unknowns', body: ['Whether this pattern should extend to comments isn’t discussed.'] },
    ],
    sources: ['repoFile', 'c2', 'pr5'],
  },
]

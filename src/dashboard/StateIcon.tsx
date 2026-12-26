import { CircleCheck, CircleDot, GitMerge, GitPullRequest, GitPullRequestClosed } from 'lucide-react'

export function StateIcon({ kind, state }: { kind: 'pull_request' | 'issue'; state: string }) {
  const Icon = kind === 'issue'
    ? state === 'open' ? CircleDot : CircleCheck
    : state === 'merged' ? GitMerge : state === 'open' ? GitPullRequest : GitPullRequestClosed
  return (
    <span className="db-state" data-kind={kind} data-state={state}>
      <Icon size={16} aria-hidden="true" />
      <span className="sr-only">{state} {kind === 'issue' ? 'issue' : 'pull request'}</span>
    </span>
  )
}

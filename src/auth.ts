import { useCallback, useEffect, useState } from 'react'

// GitHub sign-in is handled by the Contexa Worker. Vercel (vercel.json) and the
// Vite dev server (vite.config.ts) forward /auth/* to it, so the session cookie
// stays on this site's origin.

/** Starts GitHub OAuth. The Worker redirects back here once the user approves. */
export const signInUrl = '/auth/github'

/** Where the Worker sends the user after signing in. */
export const dashboardUrl = '/dashboard'

/** The GitHub App's URL name, as in github.com/apps/<slug>. Empty until it is filled in. */
const appSlug: string = ''

/**
 * Where the App is installed on an account or organization. Send only signed-in users:
 * the Worker records nothing for an install without a session.
 */
export const installUrl = appSlug ? `https://github.com/apps/${appSlug}/installations/new` : null

export type GitHubUser = { id: number; login: string }

export type Session =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: GitHubUser }

function toUser(value: unknown): GitHubUser | null {
  if (typeof value !== 'object' || value === null) return null
  const { id, login } = value as Record<string, unknown>
  if (!Number.isSafeInteger(id) || typeof login !== 'string') return null
  // GitHub logins: 1–39 letters, digits or hyphens.
  if (!/^[A-Za-z0-9-]{1,39}$/.test(login)) return null
  return { id: id as number, login }
}

export function useSession() {
  const [session, setSession] = useState<Session>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetch('/auth/session', { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then(async response => {
        // 401 means signed out. Anything that isn't JSON (no Worker behind the
        // dev server, an HTML error page) is treated the same way.
        const json = response.ok && response.headers.get('Content-Type')?.includes('application/json')
        const user = json ? toUser(await response.json()) : null
        setSession(user ? { status: 'signed-in', user } : { status: 'signed-out' })
      })
      .catch(() => {
        if (!controller.signal.aborted) setSession({ status: 'signed-out' })
      })
    return () => controller.abort()
  }, [])

  /** Ends the session. Rejects if the Worker refuses, so the caller can show an error. */
  const signOut = useCallback(async () => {
    const response = await fetch('/auth/logout', { method: 'POST' })
    // 401: the session had already expired, which is the outcome we wanted.
    if (!response.ok && response.status !== 401) throw new Error(`Sign-out failed (${response.status})`)
    setSession({ status: 'signed-out' })
  }, [])

  return { session, signOut }
}

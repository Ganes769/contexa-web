import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LoaderCircle, LogOut } from 'lucide-react'
import { signInUrl, useSession } from '../auth'
import { CopyButton, Logo } from './ui'

// Contexa's MCP server lives on this site; vercel.json forwards it to the Worker.
// In local dev the site runs on Vite; connect straight to the local Worker.
const mcpUrl = window.location.hostname === 'localhost' ? 'http://localhost:8787/mcp' : `${window.location.origin}/mcp`
const connectCommand = `claude mcp add --transport http contexa ${mcpUrl}`

/** Header control: "Sign in" with GitHub, or the signed-in user's avatar and a sign-out panel. */
export default function Account() {
  const { session, signOut } = useSession()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [failed, setFailed] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const signInLink = useRef<HTMLAnchorElement>(null)
  const focusSignIn = useRef(false)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // After signing out, the button that had focus is gone; hand focus to "Sign in".
  useEffect(() => {
    if (session.status === 'signed-out' && focusSignIn.current) {
      focusSignIn.current = false
      signInLink.current?.focus()
    }
  }, [session.status])

  if (session.status !== 'signed-in') {
    // While the session loads, keep the button's space but hide it, so the header doesn't shift.
    return (
      <a
        ref={signInLink}
        className="cx-btn cx-btn-ghost cx-btn-sm cx-signin"
        href={signInUrl}
        aria-label="Sign in with GitHub"
        data-pending={session.status === 'loading' || undefined}
      >
        <Logo name="github" size={15} />
        <span className="cx-signin-text">Sign in</span>
      </a>
    )
  }

  const { id, login } = session.user

  async function handleSignOut() {
    setSigningOut(true)
    setFailed(false)
    focusSignIn.current = true
    try {
      await signOut()
      setOpen(false)
    } catch {
      focusSignIn.current = false
      setFailed(true)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="cx-account" ref={root}>
      <button
        ref={toggle}
        type="button"
        className="cx-account-toggle"
        aria-label={`Account: @${login}`}
        aria-expanded={open}
        aria-controls="cx-account-panel"
        onClick={() => setOpen(!open)}
      >
        <img
          className="cx-avatar"
          src={`https://avatars.githubusercontent.com/u/${id}?s=48&v=4`}
          width={22}
          height={22}
          alt=""
          onError={e => { e.currentTarget.hidden = true }}
        />
        <span className="cx-account-login">@{login}</span>
        <ChevronDown className="cx-account-chevron" size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="cx-account-panel" id="cx-account-panel">
          <p>
            Signed in with GitHub as{' '}
            <a href={`https://github.com/${login}`} target="_blank" rel="noreferrer">@{login}</a>
          </p>
          <div className="cx-account-connect">
            <p><b>Connect Claude Code</b></p>
            <div className="cx-account-cmd">
              <code>{connectCommand}</code>
              <CopyButton text={connectCommand} label="Copy the Claude Code command" />
            </div>
            <p>Then run <code>/mcp</code> in Claude Code, choose <code>contexa</code> and authenticate. You’re already signed in here, so just choose <b>Allow</b>.</p>
          </div>
          <button type="button" className="cx-account-signout" onClick={handleSignOut} disabled={signingOut}>
            {signingOut
              ? <><LoaderCircle size={14} className="spin" aria-hidden="true" /> Signing out…</>
              : <><LogOut size={14} aria-hidden="true" /> Sign out</>}
          </button>
          {failed && <p role="alert" className="cx-account-error">Couldn’t sign out. Try again.</p>}
        </div>
      )}
    </div>
  )
}

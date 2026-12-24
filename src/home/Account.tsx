import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, LoaderCircle, LogOut } from 'lucide-react'
import { signInUrl, useSession } from '../auth'
import SetupGuide from './SetupGuide'
import { Logo } from './ui'

// Set once a user has seen the setup guide, so it opens by itself only after their first sign-in.
const guideSeenKey = (id: number) => `contexa:setup-guide-seen:${id}`

/** Header control: "Sign in" with GitHub, or the signed-in user's avatar and a sign-out panel. */
export default function Account() {
  const { session, signOut } = useSession()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [failed, setFailed] = useState(false)
  const [guide, setGuide] = useState(false)
  const guideWasOpen = useRef(false)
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

  const userId = session.status === 'signed-in' ? session.user.id : null
  useEffect(() => {
    if (userId === null) return
    try {
      if (!localStorage.getItem(guideSeenKey(userId))) setGuide(true)
    } catch { /* Storage blocked: the guide stays one click away in the account menu. */ }
  }, [userId])

  // The menu item that opened the guide is gone by the time it closes; return focus to the toggle.
  useEffect(() => {
    if (guideWasOpen.current && !guide) toggle.current?.focus()
    guideWasOpen.current = guide
  }, [guide])

  function closeGuide() {
    setGuide(false)
    if (userId === null) return
    try { localStorage.setItem(guideSeenKey(userId), '1') } catch { /* see above */ }
  }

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
          <button type="button" className="cx-account-setup" onClick={() => { setOpen(false); setGuide(true) }}>
            <span className="cx-account-setup-icon"><Logo name="claude" size={16} /></span>
            <span>
              <strong>Connect your AI assistant</strong>
              <span>Step-by-step setup for Claude, ChatGPT and Codex</span>
            </span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
          <button type="button" className="cx-account-signout" onClick={handleSignOut} disabled={signingOut}>
            {signingOut
              ? <><LoaderCircle size={14} className="spin" aria-hidden="true" /> Signing out…</>
              : <><LogOut size={14} aria-hidden="true" /> Sign out</>}
          </button>
          {failed && <p role="alert" className="cx-account-error">Couldn’t sign out. Try again.</p>}
        </div>
      )}
      {guide && <SetupGuide login={login} close={closeGuide} />}
    </div>
  )
}

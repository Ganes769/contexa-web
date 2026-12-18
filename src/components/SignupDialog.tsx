import { ArrowRight, Check, LoaderCircle, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'

export default function SignupDialog({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')

  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    element.querySelector('input')?.focus()
    return () => element.close()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const email = new FormData(event.currentTarget).get('email')
    setStatus('sending')
    try {
      const response = await fetch(import.meta.env.VITE_WAITLIST_ENDPOINT || '/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!response.ok || (await response.json()).ok !== true) throw new Error()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="signup-title" onCancel={close}
      onClick={(event) => { if (event.target === dialog.current) close() }}>
      <div className="signup relative">
        <button className="icon-button absolute top-4 right-4" aria-label="Close dialog" onClick={close}>
          <X size={20} />
        </button>
        {status === 'success' ? (
          <div role="status">
            <div className="beacon-mark"><Check size={32} /></div>
            <h2 id="signup-title">You’re on the list.</h2>
            <p>We’ll email you when your Contexa invite is ready.</p>
            <button autoFocus className="button primary mt-6 w-full" onClick={close}>Done</button>
          </div>
        ) : (
          <>
            <div className="beacon-mark"><img src="/contexa.svg" alt="" width="29" /></div>
            <h2 id="signup-title">Get early access</h2>
            <p>Join the waitlist to try Contexa with your team’s tools and AI coding assistants.</p>
            <form onSubmit={submit} className="mt-6 flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="email">Work email</label>
              <input id="email" name="email" type="email" autoComplete="email"
                required maxLength={254} pattern=".+@.+\..+" placeholder="you@company.com" />
              {status === 'error' && (
                <span role="alert" className="text-sm text-error">Couldn’t save your email. Please try again.</span>
              )}
              <button className="button primary mt-2" disabled={status === 'sending'}>
                {status === 'sending' ? <>Joining… <LoaderCircle size={17} className="spin" /></>
                  : <>Join the waitlist <ArrowRight size={17} /></>}
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  )
}

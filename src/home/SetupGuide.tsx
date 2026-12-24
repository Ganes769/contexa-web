import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ExternalLink, Info, MessagesSquare, Terminal, X } from 'lucide-react'
import { mcpUrl } from '../mcp'
import { CopyButton, Logo } from './ui'

const firstPrompt = 'Use explain_context to explain PR 1 in owner/repo'
const claudeConnectors = 'https://claude.ai/customize/connectors'
const claudeNewChat = 'https://claude.ai/new'
const chatgptConnectors = 'https://chatgpt.com/#settings/Connectors'
const chatgptNewChat = 'https://chatgpt.com/'
const claudeCodeAdd = `claude mcp add --transport http contexa ${mcpUrl}`
const codexAdd = `codex mcp add contexa --url ${mcpUrl}`
const codexLogin = 'codex mcp login contexa'

type Client = 'claude' | 'claude-code' | 'chatgpt' | 'codex'
type Step = { title: string; summary: string; body: ReactNode }
type Guide = { tab: string; name: string; icon: ReactNode; steps: Step[] }

function Field({ label, value, copyLabel }: { label: string; value: string; copyLabel: string }) {
  return (
    <div className="cx-setup-fieldwrap">
      <span className="cx-setup-label">{label}</span>
      <div className="cx-setup-field">
        <code>{value}</code>
        <CopyButton text={value} label={copyLabel} />
      </div>
    </div>
  )
}

function Tip({ children }: { children: ReactNode }) {
  return <p className="cx-setup-tip"><Info size={15} aria-hidden="true" /><span>{children}</span></p>
}

function ExternalButton({ href, primary, onClick, children }: { href: string; primary?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <a className={`cx-btn cx-btn-sm ${primary ? 'cx-btn-primary' : 'cx-btn-ghost'}`} href={href}
      target="_blank" rel="noreferrer" onClick={onClick}>
      {children}
      <ExternalLink size={14} aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

/** Step-by-step dialog for connecting Contexa to Claude, ChatGPT or Codex. */
export default function SetupGuide({ login, close }: { login: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [client, setClient] = useState<Client>('claude')
  const [current, setCurrent] = useState(0)
  const [copied, setCopied] = useState<'url' | 'prompt' | null>(null)
  const moved = useRef(false)

  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    // Start on the step's heading rather than the close button, so reading begins with the content.
    heading.current?.focus()
    return () => element.close()
  }, [])

  // Move focus to the new step's heading after Back, Next or a step in the list.
  useEffect(() => {
    if (moved.current) heading.current?.focus()
    moved.current = false
  }, [current, client])

  function go(index: number) {
    moved.current = true
    setCurrent(index)
  }

  function pickClient(next: Client) {
    setClient(next)
    setCurrent(0)
    setCopied(null)
  }

  // Runs in the click on a link that opens the assistant, so the browser allows the clipboard.
  // The link keeps working as a plain link if copying fails.
  function copyThenOpen(what: 'url' | 'prompt', nextStep?: number) {
    return () => {
      navigator.clipboard.writeText(what === 'url' ? mcpUrl : firstPrompt)
        .then(() => setCopied(what), () => setCopied(null))
      // Change step only after the click: removing the link mid-click can cancel the new tab.
      if (nextStep !== undefined) setTimeout(() => go(nextStep))
    }
  }

  const copiedUrl = copied === 'url' && (
    <p className="cx-setup-ok" role="status"><Check size={15} aria-hidden="true" /> The connector URL is on your clipboard.</p>
  )
  const copiedPrompt = copied === 'prompt' && (
    <p className="cx-setup-ok" role="status"><Check size={15} aria-hidden="true" /> The question is on your clipboard. Paste it into the new chat.</p>
  )
  const ownRepo = <>with your own repository in place of <code>owner/repo</code></>

  const guides: Record<Client, Guide> = {
    claude: {
      tab: 'Claude web and Desktop',
      name: 'Claude',
      icon: <Logo name="claude" size={14} />,
      steps: [
        {
          title: 'Open Claude’s connectors',
          summary: 'Copy the URL and go to Claude',
          body: <>
            <p>Contexa joins Claude as a custom connector. Copy its URL, then open Claude’s connector settings.</p>
            <Field label="Connector URL" value={mcpUrl} copyLabel="Copy the Contexa connector URL" />
            <div className="cx-setup-actions">
              <ExternalButton href={claudeConnectors} primary onClick={copyThenOpen('url', 1)}>
                <Logo name="claude" size={15} /> Copy URL and open Claude
              </ExternalButton>
            </div>
            <Tip>Using Claude Desktop? Open <b>Settings → Connectors</b> in the app instead. The steps are the same.</Tip>
          </>,
        },
        {
          title: 'Add a custom connector',
          summary: 'Paste the Contexa URL',
          body: <>
            {copiedUrl}
            <ol className="cx-setup-list">
              <li>In Connectors, choose <b>Add custom connector</b>.</li>
              <li>Name it <b>Contexa</b> and paste the connector URL.</li>
              <li>If Claude asks how to authenticate, choose <b>OAuth</b> with automatic registration.</li>
              <li>Select <b>Add</b>.</li>
            </ol>
            <Field label="Connector URL" value={mcpUrl} copyLabel="Copy the Contexa connector URL" />
            <div className="cx-setup-actions">
              <ExternalButton href={claudeConnectors}><Logo name="claude" size={15} /> Open Claude’s connectors</ExternalButton>
            </div>
          </>,
        },
        {
          title: 'Connect with GitHub',
          summary: 'Approve access to Contexa',
          body: <>
            <ol className="cx-setup-list">
              <li>Next to Contexa, choose <b>Connect</b>. A Contexa page opens.</li>
              <li>Choose <b>Allow</b>.</li>
              <li>If GitHub asks you to sign in or authorize Contexa, approve it. You’re signed in here as <b>@{login}</b>.</li>
            </ol>
            <Tip>Contexa reads only the repositories its GitHub App can access. Claude shows Contexa as connected when this step works.</Tip>
          </>,
        },
        {
          title: 'Ask your first question',
          summary: 'Try it in a new chat',
          body: <>
            {copiedPrompt}
            <p>Start a new chat, open the tools menu and turn on <b>Contexa</b>. Then ask about a pull request, {ownRepo}:</p>
            <Field label="First question" value={firstPrompt} copyLabel="Copy the first question" />
            <div className="cx-setup-actions">
              <ExternalButton href={claudeNewChat} primary onClick={copyThenOpen('prompt')}>
                <Logo name="claude" size={15} /> Copy question and open Claude
              </ExternalButton>
            </div>
          </>,
        },
      ],
    },
    'claude-code': {
      tab: 'Claude Code',
      name: 'Claude Code',
      icon: <Terminal size={14} aria-hidden="true" />,
      steps: [
        {
          title: 'Add the server',
          summary: 'One command in your terminal',
          body: <>
            <p>In a terminal, run this command to add Contexa to Claude Code:</p>
            <Field label="Terminal" value={claudeCodeAdd} copyLabel="Copy the Claude Code command" />
            <Tip>You need the <a href="https://docs.anthropic.com/en/docs/claude-code" target="_blank" rel="noreferrer">Claude Code CLI</a>.</Tip>
          </>,
        },
        {
          title: 'Sign in with GitHub',
          summary: 'Authenticate from /mcp',
          body: <>
            <ol className="cx-setup-list">
              <li>In Claude Code, run <code>/mcp</code> and choose <b>contexa</b>.</li>
              <li>Select <b>Authenticate</b>. Your browser opens a Contexa page.</li>
              <li>Choose <b>Allow and sign in with GitHub</b>, then approve on GitHub.</li>
            </ol>
            <Tip>To check that it worked, run <code>claude mcp list</code>. Contexa should show as connected.</Tip>
          </>,
        },
        {
          title: 'Ask your first question',
          summary: 'Start a new conversation',
          body: <>
            <p>Start a new Claude Code conversation and ask, {ownRepo}:</p>
            <Field label="First question" value={firstPrompt} copyLabel="Copy the first question" />
          </>,
        },
      ],
    },
    chatgpt: {
      tab: 'ChatGPT',
      name: 'ChatGPT',
      icon: <MessagesSquare size={14} aria-hidden="true" />,
      steps: [
        {
          title: 'Turn on developer mode',
          summary: 'Allow custom connectors',
          body: <>
            <p>ChatGPT adds your own MCP servers, such as Contexa, in developer mode.</p>
            <ol className="cx-setup-list">
              <li>Open ChatGPT’s settings and go to <b>Apps &amp; Connectors</b>.</li>
              <li>Under <b>Advanced settings</b>, turn on <b>Developer mode</b>.</li>
            </ol>
            <div className="cx-setup-actions">
              <ExternalButton href={chatgptConnectors} primary onClick={copyThenOpen('url', 1)}>
                <MessagesSquare size={15} aria-hidden="true" /> Copy URL and open ChatGPT
              </ExternalButton>
            </div>
            <Tip>Developer mode depends on your ChatGPT plan and, on work accounts, on your admin. If you can’t find it, check your plan or ask your admin.</Tip>
          </>,
        },
        {
          title: 'Create the connector',
          summary: 'Paste the Contexa URL',
          body: <>
            {copiedUrl}
            <ol className="cx-setup-list">
              <li>In <b>Apps &amp; Connectors</b>, choose <b>Create</b>.</li>
              <li>Name it <b>Contexa</b> and paste the connector URL as the MCP server URL.</li>
              <li>Set authentication to <b>OAuth</b>.</li>
              <li>Confirm that you trust the connector, then choose <b>Create</b>.</li>
            </ol>
            <Field label="Connector URL" value={mcpUrl} copyLabel="Copy the Contexa connector URL" />
          </>,
        },
        {
          title: 'Connect with GitHub',
          summary: 'Approve access to Contexa',
          body: <>
            <ol className="cx-setup-list">
              <li>ChatGPT opens a Contexa page. Choose <b>Allow</b>.</li>
              <li>If GitHub asks you to sign in or authorize Contexa, approve it. You’re signed in here as <b>@{login}</b>.</li>
            </ol>
            <Tip>Contexa reads only the repositories its GitHub App can access.</Tip>
          </>,
        },
        {
          title: 'Ask your first question',
          summary: 'Try it in a new chat',
          body: <>
            {copiedPrompt}
            <p>Start a new chat. From the <b>+</b> menu, choose developer mode and turn on <b>Contexa</b>. Then ask, {ownRepo}:</p>
            <Field label="First question" value={firstPrompt} copyLabel="Copy the first question" />
            <div className="cx-setup-actions">
              <ExternalButton href={chatgptNewChat} primary onClick={copyThenOpen('prompt')}>
                <MessagesSquare size={15} aria-hidden="true" /> Copy question and open ChatGPT
              </ExternalButton>
            </div>
          </>,
        },
      ],
    },
    codex: {
      tab: 'Codex',
      name: 'Codex',
      icon: <Logo name="codex" size={14} />,
      steps: [
        {
          title: 'Add the server',
          summary: 'One command in your terminal',
          body: <>
            <p>In a terminal, run this command to add Contexa to the Codex CLI:</p>
            <Field label="Terminal" value={codexAdd} copyLabel="Copy the Codex command" />
            <Tip>You need the <a href="https://github.com/openai/codex" target="_blank" rel="noreferrer">Codex CLI</a>.</Tip>
          </>,
        },
        {
          title: 'Sign in with GitHub',
          summary: 'Run codex mcp login',
          body: <>
            <p>Run this command. Your browser opens a Contexa page:</p>
            <Field label="Terminal" value={codexLogin} copyLabel="Copy the Codex sign-in command" />
            <ol className="cx-setup-list">
              <li>Choose <b>Allow and sign in with GitHub</b>.</li>
              <li>Approve on GitHub, then return to the terminal.</li>
            </ol>
            <Tip>To check that it worked, run <code>codex mcp list</code>. Contexa should be listed.</Tip>
          </>,
        },
        {
          title: 'Ask your first question',
          summary: 'Start a Codex session',
          body: <>
            <p>Run <code>codex</code> and ask, {ownRepo}:</p>
            <Field label="First question" value={firstPrompt} copyLabel="Copy the first question" />
          </>,
        },
      ],
    },
  }

  const guide = guides[client]
  const steps = guide.steps
  const step = steps[current]
  const last = current === steps.length - 1

  return (
    <dialog ref={dialog} className="cx-setup" aria-labelledby="cx-setup-title" onCancel={close}>
      <div className="cx-setup-head">
        <div className="cx-setup-marks" aria-hidden="true">
          <span className="cx-setup-mark"><img src="/contexa.svg" alt="" width={18} height={18} /></span>
          <span className="cx-setup-join" />
          <span className="cx-setup-mark">{guide.icon}</span>
        </div>
        <h2 id="cx-setup-title">Connect Contexa to {guide.name}</h2>
        <p>You’re signed in as <b>@{login}</b>. Follow these steps so {guide.name} can explain your pull requests.</p>
        <button type="button" className="cx-setup-close" aria-label="Close setup guide" onClick={close}>
          <X size={18} />
        </button>
        <div className="cx-setup-tabs" role="group" aria-label="Where you use AI">
          {(Object.keys(guides) as Client[]).map(key => (
            <button key={key} type="button" aria-pressed={client === key} onClick={() => pickClient(key)}>
              {guides[key].icon} {guides[key].tab}
            </button>
          ))}
        </div>
      </div>

      <div className="cx-setup-body">
        <ol className="cx-setup-rail" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s.title} data-done={i < current || undefined}>
              <button type="button" aria-current={i === current ? 'step' : undefined} onClick={() => go(i)}>
                <span className="cx-setup-dot">{i < current ? <Check size={13} aria-hidden="true" /> : i + 1}</span>
                <span className="cx-setup-rail-title">{s.title}</span>
                <span className="cx-setup-rail-sub">{s.summary}</span>
              </button>
            </li>
          ))}
        </ol>

        <section className="cx-setup-step" key={`${client}-${current}`} aria-labelledby="cx-setup-step-title">
          <p className="cx-setup-count">Step {current + 1} of {steps.length}</p>
          <h3 id="cx-setup-step-title" ref={heading} tabIndex={-1}>{step.title}</h3>
          {step.body}
        </section>
      </div>

      <div className="cx-setup-foot">
        <span className="cx-setup-progress" aria-hidden="true">
          <span style={{ width: `${((current + 1) / steps.length) * 100}%` }} />
        </span>
        {!last && <button type="button" className="cx-setup-skip" onClick={close}>Skip for now</button>}
        <div className="cx-setup-nav">
          {current > 0 && (
            <button type="button" className="cx-btn cx-btn-sm cx-btn-ghost" onClick={() => go(current - 1)}>
              <ArrowLeft size={14} aria-hidden="true" /> Back
            </button>
          )}
          {last
            ? <button type="button" className="cx-btn cx-btn-sm cx-btn-primary" onClick={close}><Check size={14} aria-hidden="true" /> Done</button>
            : <button type="button" className="cx-btn cx-btn-sm cx-btn-primary" onClick={() => go(current + 1)}>Next <ArrowRight size={14} aria-hidden="true" /></button>}
        </div>
      </div>
    </dialog>
  )
}
